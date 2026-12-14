import { Checkbox } from "../../ui/primitives/forms/checkbox";
import { Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import day from "@fullcalendar/daygrid";
import grid from "@fullcalendar/timegrid";
import list from "@fullcalendar/list";
import drag from "@fullcalendar/interaction";
import zones from "@fullcalendar/luxon3";
import recurring from "@fullcalendar/rrule";
import ru from "@fullcalendar/core/locales/ru";
import type { EventInput, EventApi } from "@fullcalendar/core";
import { DateTime } from "luxon";
import { Button } from "../../ui/primitives/actions/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "../../ui/primitives/overlays/dialog";
import { Input } from "../../ui/primitives/forms/input";
export type Appointment = {
  id: string;
  title: string;
  start: string;
  end: string;
  zone: string;
  allDay: boolean;
  rule?: string;
  exclude?: string[];
};
export type CalendarEdit = {
  action: "save" | "delete";
  event: Appointment;
  scope: "series" | "occurrence";
  originalStart?: string;
};
function source(e: Appointment): EventInput {
  if (!e.rule) return { ...e };
  const start = DateTime.fromISO(e.start, { zone: e.zone });
  const end = DateTime.fromISO(e.end, { zone: e.zone });
  return {
    id: e.id,
    title: e.title,
    allDay: e.allDay,
    rrule:
      "DTSTART" +
      (e.allDay ? ";VALUE=DATE:" : ";TZID=" + e.zone + ":") +
      start.toFormat(e.allDay ? "yyyyMMdd" : "yyyyMMdd'T'HHmmss") +
      "\nRRULE:" +
      e.rule.replace(/^RRULE:/, ""),
    exdate: e.exclude,
    duration: e.allDay
      ? { days: end.diff(start, "days").days }
      : { milliseconds: end.toMillis() - start.toMillis() },
  };
}
function occurrence(api: EventApi, original: Appointment): Appointment {
  return {
    ...original,
    title: api.title,
    allDay: api.allDay,
    start: api.allDay ? api.startStr : api.start!.toISOString(),
    end: api.allDay ? api.endStr : api.end!.toISOString(),
  };
}
export function Scheduler({
  events,
  zone = "UTC",
  locale = "ru",
  onEdit,
  allowOverlap = true,
  initialDate,
}: {
  events: Appointment[];
  zone?: string;
  locale?: string;
  onEdit: (edit: CalendarEdit) => Promise<void> | void;
  allowOverlap?: boolean;
  initialDate?: string;
}) {
  const ref = useRef<FullCalendar>(null);
  const [draft, set] = useState<Appointment>();
  const [error, fail] = useState(""),
    [busy, lock] = useState(false);
  const [original, remember] = useState("");
  const [series, all] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(max-width: 640px)");
    const change = () =>
      ref.current
        ?.getApi()
        .changeView(mq.matches ? "listWeek" : "dayGridMonth");
    change();
    mq.addEventListener("change", change);
    return () => mq.removeEventListener("change", change);
  }, []);
  function edit(e: Appointment) {
    fail("");
    remember(e.start);
    set(e);
    all(false);
  }
  async function commit(change: CalendarEdit, revert?: () => void) {
    if (busy) {
      revert?.();
      return;
    }
    lock(true);
    fail("");
    try {
      await onEdit(change);
      set(undefined);
    } catch {
      revert?.();
      fail("Изменения не сохранены");
    } finally {
      lock(false);
    }
  }
  function create(start = DateTime.now().setZone(zone)) {
    edit({
      id: crypto.randomUUID(),
      title: "",
      zone,
      allDay: false,
      start: start.toUTC().toISO()!,
      end: start.plus({ hours: 1 }).toUTC().toISO()!,
    });
  }
  const input = (key: "start" | "end") =>
    draft && (
      <Input
        required
        type={draft.allDay ? "date" : "datetime-local"}
        value={
          draft.allDay
            ? draft[key]
            : DateTime.fromISO(draft[key], { zone: draft.zone }).toFormat(
                "yyyy-MM-dd'T'HH:mm",
              )
        }
        onChange={(e) => {
          const dt = DateTime.fromISO(e.target.value, { zone: draft.zone });
          if (dt.isValid)
            set({
              ...draft,
              [key]: draft.allDay ? dt.toISODate()! : dt.toUTC().toISO()!,
            });
        }}
      />
    );
  return (
    <div className="ui-module ui-workbench ui-scheduler">
      <header className="ui-tools">
        <strong>{locale.startsWith("ru") ? "Календарь" : "Calendar"}</strong>
        <Button size="sm" className="ms-auto" onClick={() => create()}>
          <Plus />
          Новое событие
        </Button>
      </header>
      <FullCalendar
        ref={ref}
        initialDate={initialDate}
        plugins={[day, grid, list, drag, zones, recurring]}
        locales={[ru]}
        locale={locale}
        timeZone={zone}
        buttonIcons={false}
        buttonText={{ prev: "‹", next: "›" }}
        height="auto"
        eventTimeFormat={{ hour: "2-digit", minute: "2-digit", hour12: false }}
        eventDidMount={({ el, event }) => {
          el.title = event.title;
        }}
        events={events.map(source)}
        editable={!busy}
        eventOverlap={allowOverlap}
        forceEventDuration
        dayCellDidMount={({ el }) => el.removeAttribute("aria-labelledby")}
        headerToolbar={{
          left: "prev,next title",
          center: "today",
          right: "dayGridMonth,timeGridWeek,timeGridDay,listWeek",
        }}
        dateClick={(e) => create(DateTime.fromISO(e.dateStr, { zone }))}
        eventClick={({ event }) => {
          const row = events.find((e) => e.id === event.id);
          if (row) edit(occurrence(event, row));
        }}
        eventChange={({ event, oldEvent, revert }) => {
          const row = events.find((e) => e.id === event.id);
          if (!row || !event.end) {
            revert();
            return;
          }
          void commit(
            {
              action: "save",
              event: occurrence(event, row),
              scope: "occurrence",
              originalStart: occurrence(oldEvent, row).start,
            },
            revert,
          );
        }}
      />
      {!draft && error && <p role="alert">{error}</p>}
      <Dialog
        open={!!draft}
        onOpenChange={(v) => {
          if (!v && !busy) set(undefined);
        }}
      >
        <DialogContent>
          <DialogTitle>Событие</DialogTitle>
          {draft && (
            <form
              className="ui-module ui-event grid gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.title.trim() || draft.end <= draft.start) {
                  fail("Проверьте название и интервал");
                  return;
                }
                if (
                  !allowOverlap &&
                  ref.current
                    ?.getApi()
                    .getEvents()
                    .some(
                      (a) =>
                        a.id !== draft.id &&
                        a.start &&
                        a.end &&
                        a.start.getTime() < Date.parse(draft.end) &&
                        a.end.getTime() > Date.parse(draft.start),
                    )
                ) {
                  fail("Интервалы пересекаются");
                  return;
                }
                void commit({
                  action: "save",
                  event: draft,
                  originalStart: original,
                  scope: series ? "series" : "occurrence",
                });
              }}
            >
              <label>
                Название
                <Input
                  required
                  value={draft.title}
                  onChange={(e) => set({ ...draft, title: e.target.value })}
                />
              </label>
              <label>
                Начало · {draft.zone}
                {input("start")}
              </label>
              <label>Конец{input("end")}</label>
              <label>
                <Checkbox
                  checked={draft.allDay}
                  onCheckedChange={(checked) => {
                    const start = DateTime.fromISO(draft.start, {
                        zone: draft.zone,
                      }).startOf("day"),
                      end = start.plus({ days: 1 });
                    set({
                      ...draft,
                      allDay: checked,
                      start: checked
                        ? start.toISODate()!
                        : start.toUTC().toISO()!,
                      end: checked ? end.toISODate()! : end.toUTC().toISO()!,
                    });
                  }}
                />{" "}
                Весь день
              </label>
              <label>
                Повтор
                <select
                  className="ui-entry"
                  value={draft.rule ?? ""}
                  onChange={(e) =>
                    set({ ...draft, rule: e.target.value || undefined })
                  }
                >
                  <option value="">Нет</option>
                  <option value="FREQ=DAILY">Ежедневно</option>
                  <option value="FREQ=WEEKLY">Еженедельно</option>
                  <option value="FREQ=MONTHLY">Ежемесячно</option>
                </select>
              </label>
              {events.some((e) => e.id === draft.id && e.rule) && (
                <label>
                  <Checkbox checked={series} onCheckedChange={all} /> Вся серия
                </label>
              )}
              {error && <p role="alert">{error}</p>}
              <Button disabled={busy} type="submit">
                Сохранить
              </Button>
              {events.some((e) => e.id === draft.id) && (
                <Button
                  disabled={busy}
                  type="button"
                  variant="destructive"
                  onClick={() =>
                    commit({
                      action: "delete",
                      event: draft,
                      originalStart: original,
                      scope: series ? "series" : "occurrence",
                    })
                  }
                >
                  Удалить
                </Button>
              )}
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
