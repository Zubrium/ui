import { SiteViewport } from './SiteViewport'
export default { title: 'Components/SiteViewport' }
export const Viewer = {
  render: () => <SiteViewport src="https://example.com" title="Пример сайта" origins={['https://example.com']} />,
}
