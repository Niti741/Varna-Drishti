# Varna Drishti 👁️🌈

**Varna Drishti** (meaning *"Color Vision"* or *"Color Insight"* in Sanskrit) is a premium, light-themed web application designed to simulate color vision deficiencies (CVD) in real-time. It allows developers, designers, and educators to upload custom images and visualize how they appear to individuals experiencing different forms of color blindness.

Live Demo: *(Link your Netlify deployment URL here!)*

---

## 🚀 Key Features

*   **Physiologically Accurate Simulations**: Emulates major color vision deficiencies based on the scientifically-backed **Machado 2009 model**:
    *   **Protanopia** (Red-blindness, L-cones absent)
    *   **Deuteranopia** (Green-blindness, M-cones absent)
    *   **Tritanopia** (Blue-blindness, S-cones absent)
    *   **Achromatopsia** (Total color-blindness, monochromacy)
*   **Dynamic Severity Control**: An interactive slider allows users to adjust the deficiency strength dynamically from **0% (Normal Vision)** to **100% (Complete Dichromacy)**, interpolating the simulation matrix in real-time.
*   **Three Comparison Modes**:
    *   **Split Screen (Slider)**: A draggable divider line showing the original colors on the left and the simulated deficiency on the right (perfectly aligned under zoom and pan).
    *   **Side-by-Side**: Two viewports displayed next to each other for side-by-side detail comparisons.
    *   **Hover Toggle**: Hovering (or tapping and holding) over the simulated image instantly reveals the original colors.
*   **Advanced Inspector Tools**:
    *   **Synchronized Pan & Zoom**: Scroll-wheel zoom and mouse-drag panning up to 5x. Transforms are mirrored in real-time between comparison panels for close-up inspection.
    *   **Pixel Eyedropper**: Inspect individual pixels. Displays the original Hex/RGB values, runs the matrix simulation in JavaScript, and displays the transformed color values and swatches side-by-side in a tooltip.
    *   **Reference Calibration Spectrum**: Displays a standard visible light wavelength spectrum band. A second band is filtered under the active deficiency, showing immediately how the visible rainbow shifts.
*   **Built-in Preset Test Charts**: Zero-placeholder design. Includes four high-contrast sample images generated dynamically via HTML5 Canvas (Fruits Basket, Calibration Chart, Hot Air Balloons, and Landscape) to allow instant testing.
*   **Light-Themed UI**: Sleek, accessible design adhering to clean whites, soft slates, Outfit/Inter typography, and subtle micro-animations.
*   **Fully Client-Side & Offline Ready**: Built with vanilla HTML5, CSS3, and JavaScript. Has zero external dependencies, zero build requirements, and does not cause CORS security blocks when run locally directly as a `file:///` page.

---

## 🛠️ Technical Details & Simulation Math

The simulation utilizes SVG `<feColorMatrix>` filters. To support anomalous trichromacy (partial deficiency), the active matrix is calculated in JavaScript as a linear interpolation (lerp) between the identity matrix ($I$) and the dichromat target matrix ($M_{\text{CVD}}$) based on the slider severity ($s \in [0.0, 1.0]$):

$$\text{Matrix}_{\text{active}} = (1 - s) \cdot I + s \cdot M_{\text{CVD}}$$

### Coefficients Used (Machado 2009 Models)

*   **Protanopia**:
    $$\begin{pmatrix} 0.56667 & 0.43333 & 0 & 0 & 0 \\ 0.55833 & 0.44167 & 0 & 0 & 0 \\ 0 & 0.24167 & 0.75833 & 0 & 0 \\ 0 & 0 & 0 & 1 & 0 \end{pmatrix}$$
*   **Deuteranopia**:
    $$\begin{pmatrix} 0.625 & 0.375 & 0 & 0 & 0 \\ 0.7 & 0.3 & 0 & 0 & 0 \\ 0 & 0.3 & 0.7 & 0 & 0 \\ 0 & 0 & 0 & 1 & 0 \end{pmatrix}$$
*   **Tritanopia**:
    $$\begin{pmatrix} 0.95 & 0.05 & 0 & 0 & 0 \\ 0 & 0.43333 & 0.56667 & 0 & 0 \\ 0 & 0.475 & 0.525 & 0 & 0 \\ 0 & 0 & 0 & 1 & 0 \end{pmatrix}$$
*   **Achromatopsia**:
    $$\begin{pmatrix} 0.299 & 0.587 & 0.114 & 0 & 0 \\ 0.299 & 0.587 & 0.114 & 0 & 0 \\ 0.299 & 0.587 & 0.114 & 0 & 0 \\ 0 & 0 & 0 & 1 & 0 \end{pmatrix}$$

---

## 🏃 How to Run Locally

1. Clone or download this repository.
2. Double-click the `index.html` file to open it directly in Chrome, Firefox, Edge, or Safari. No local development server or terminal setup is required.

---

## ☁️ Deploying to Netlify

1. Go to [Netlify](https://app.netlify.com/) and log in.
2. Click **Add new site** > **Import an existing project**.
3. Select **GitHub** and connect your account.
4. Select the **Varna-Drishti** repository.
5. Under Build Settings:
   *   Leave **Build Command** blank.
   *   Ensure the **Publish Directory** is set to root (`/` or `.`).
6. Click **Deploy site**. Netlify will host the site and automatically update it whenever you push changes to your GitHub `main` branch.
