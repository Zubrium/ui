import { ImageEditor, imageRecipe } from './index'
import still from '../demo/still.svg'
export default { title: 'Media/ImageEditor' }
export const Edit = { render: () => <ImageEditor src={still} initial={imageRecipe(800, 450, 'Закат')} /> }
