import { AudioWaveform } from './index'

export default { title: 'Components/AudioWaveform' }
const peaks = Array.from({ length: 64 }, (_, i) => Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.13)))
export const Playback = {
  render: () => <div style={{ width: 'min(100%, 32rem)' }}>
    <AudioWaveform peaks={peaks} progress={0.42} state="playing" />
  </div>,
}
export const Recording = {
  render: () => <div style={{ width: 'min(100%, 20rem)' }}><AudioWaveform level={0.7} state="recording" /></div>,
}
