# Prototipos Visuales: Estilo iOS Light Glassmorphism

Hemos fusionado el minimalismo limpio del estilo iOS con un acabado **Glassmorphism de tonalidad clara** (efecto de vidrio esmerilado translúcido con desenfoque de fondo y bordes blancos ultra-delgados), similar a la interfaz de visionOS o el Centro de Control de macOS.

````carousel
![Popup Glassmorphic Claro (iOS)](/C:/Users/jcerv/.gemini/antigravity/brain/e5d3b84f-798f-4efd-abfc-b5e634b08238/ios_glass_popup_mockup_1780892852221.png)
- **Efecto Frosted Glass**: Fondo blanco semi-transparente con desenfoque de fondo (`backdrop-filter: blur`).
- **Líneas Ultrafinas**: Bordes de `0.5px` en blanco translúcido que delimitan sutilmente la tarjeta y sus secciones.
- **Detalle Pulcro**: Puntos pastel e iconos limpios monocromáticos para un aspecto profesional y no intrusivo.
<!-- slide -->
![Cápsula Flotante Glassmorphic](/C:/Users/jcerv/.gemini/antigravity/brain/e5d3b84f-798f-4efd-abfc-b5e634b08238/ios_glass_menu_mockup_1780892865589.png)
- **Cápsula de Vidrio**: Flota sobre el texto con un sombreado suave y un difuminado translúcido de fondo.
- **Acceso Directo**: Cuatro círculos pastel sutiles y un pequeño icono de papelera.
- **Integración Estética**: Se funde perfectamente con el contenido del sitio web sobre el que flota.
````

## Directrices de Desarrollo (Estilo Light Glassmorphism)
1. **Estilo del Contenedor**:
   - `background: rgba(255, 255, 255, 0.7);`
   - `backdrop-filter: blur(20px) saturate(180%);`
   - `border: 0.5px solid rgba(255, 255, 255, 0.4);`
   - `box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.04);`
2. **Tipografía**: Fuente `SF Pro` o `Inter`, pesos delgados, alto espaciado en mayúsculas (`letter-spacing`).
3. **Resaltado**: Colores pastel muy sutiles (`rgba(...)`) que permiten leer el texto de fondo perfectamente.
