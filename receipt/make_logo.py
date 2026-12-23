"""One-colour print version of the supplied logo: same pixels and shape, brightness turned into ink. Writes logo-print.js."""
import base64, io
import numpy as np
from PIL import Image
a=np.asarray(Image.open('../five-million/assets/neo-capta-logo.jpg').convert('RGB')).astype(float).max(2)[355:1005,132:1098]
ink=np.clip((a-30)/140,0,1); b=io.BytesIO(); Image.fromarray((255*(1-ink)).round().astype('uint8')).save(b,'PNG',optimize=True)
open('logo-print.js','w').write('globalThis.LOGO_PRINT="data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()+'";\n')
