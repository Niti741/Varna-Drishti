/**
 * Varna Drishti - Color Vision Deficiency Simulator
 * Core Application Logic
 */

// --- CVD Simulation Matrices (Machado 2009 Dichromacy Models) ---
const IDENTITY_MATRIX = [
  1, 0, 0, 0, 0,
  0, 1, 0, 0, 0,
  0, 0, 1, 0, 0,
  0, 0, 0, 1, 0
];

const CVD_MATRICES = {
  protanopia: [
    0.56667, 0.43333, 0.00000, 0, 0,
    0.55833, 0.44167, 0.00000, 0, 0,
    0.00000, 0.24167, 0.75833, 0, 0,
    0,       0,       0,       1, 0
  ],
  deuteranopia: [
    0.625, 0.375, 0.000, 0, 0,
    0.700, 0.300, 0.000, 0, 0,
    0.000, 0.300, 0.700, 0, 0,
    0,     0,     0,     1, 0
  ],
  tritanopia: [
    0.95, 0.05, 0.00, 0, 0,
    0.00, 0.43333, 0.56667, 0, 0,
    0.00, 0.475,   0.525,   0, 0,
    0,    0,       0,       1, 0
  ],
  achromatopsia: [
    0.299, 0.587, 0.114, 0, 0,
    0.299, 0.587, 0.114, 0, 0,
    0.299, 0.587, 0.114, 0, 0,
    0,     0,     0,     1, 0
  ]
};

// --- Application State ---
const State = {
  currentImage: null,           // HTMLImageElement
  currentImageName: 'fruits',   // Track file name/type for export
  currentVisionMode: 'normal',  // 'normal', 'protanopia', 'deuteranopia', etc.
  severity: 1.0,                // 0.0 to 1.0
  compareMode: 'split',         // 'split', 'side', 'hover'
  zoomLevel: 1.0,
  panOffset: { x: 0, y: 0 },
  isDraggingStage: false,
  dragStart: { x: 0, y: 0 },
  lastPanOffset: { x: 0, y: 0 },
  eyedropperActive: false,
  presetDataURLs: {
    fruits: '',
    spectrum: '',
    balloons: '',
    flowers: ''
  }
};

// --- DOM Elements Cache ---
const DOM = {
  dropZone: document.getElementById('drop-zone'),
  fileInput: document.getElementById('file-input'),
  presetBtns: document.querySelectorAll('.preset-btn'),
  visionCards: document.querySelectorAll('.vision-card'),
  severityContainer: document.getElementById('severity-container'),
  severitySlider: document.getElementById('severity-slider'),
  severityDisplay: document.getElementById('severity-val-display'),
  compareBtns: document.querySelectorAll('.compare-btn'),
  
  // Viewports
  workbench: document.getElementById('workbench'),
  emptyState: document.getElementById('empty-state'),
  viewportSplit: document.getElementById('viewport-split'),
  viewportSide: document.getElementById('viewport-side'),
  viewportHover: document.getElementById('viewport-hover'),
  
  // Stages & Image Elements
  stageSplit: document.getElementById('stage-split'),
  splitSimulatedContainer: document.getElementById('split-simulated-container'),
  splitHandle: document.getElementById('split-handle'),
  imgSplitOriginal: document.getElementById('img-split-original'),
  imgSplitSimulated: document.getElementById('img-split-simulated'),
  
  stageSideOriginal: document.getElementById('stage-side-original'),
  stageSideSimulated: document.getElementById('stage-side-simulated'),
  imgSideOriginal: document.getElementById('img-side-original'),
  imgSideSimulated: document.getElementById('img-side-simulated'),
  
  stageHover: document.getElementById('stage-hover'),
  imgHover: document.getElementById('img-hover'),
  
  // Tool Labels & Tooltips
  imageDimsLabel: document.getElementById('image-dims'),
  splitSimLabel: document.getElementById('split-sim-label'),
  sideSimLabel: document.getElementById('side-sim-label'),
  hoverStateLabel: document.getElementById('hover-state-label'),
  eyedropperTooltip: document.getElementById('eyedropper-tooltip'),
  pickerOrigSwatch: document.getElementById('picker-orig-swatch'),
  pickerOrigHex: document.getElementById('picker-orig-hex'),
  pickerOrigRgb: document.getElementById('picker-orig-rgb'),
  pickerSimSwatch: document.getElementById('picker-sim-swatch'),
  pickerSimHex: document.getElementById('picker-sim-hex'),
  pickerSimRgb: document.getElementById('picker-sim-rgb'),
  pickerCoords: document.getElementById('picker-coords'),
  simSpectrumLabel: document.getElementById('sim-spectrum-label'),
  
  // Toolbar Buttons
  btnEyedropper: document.getElementById('btn-eyedropper'),
  btnZoomIn: document.getElementById('btn-zoom-in'),
  btnZoomOut: document.getElementById('btn-zoom-out'),
  btnZoomReset: document.getElementById('btn-zoom-reset'),
  
  // Actions
  btnDownloadSim: document.getElementById('btn-download-sim'),
  btnDownloadComp: document.getElementById('btn-download-comp'),
  
  // Hidden Canvases
  hiddenCanvas: document.getElementById('hidden-canvas'),
  exportCanvas: document.getElementById('export-canvas'),
  
  // SVG Filter Elements
  cvdMatrix: document.getElementById('cvd-matrix'),
  
  // Educational Info
  eduInfoBox: document.getElementById('edu-info-box'),
  eduStates: document.querySelectorAll('.edu-state')
};

// --- Initialization ---
window.addEventListener('DOMContentLoaded', () => {
  generatePresetSamples();
  setupEventListeners();
  loadPreset('fruits'); // Load default fruits preset
});

// --- Preset Generators ---
function generatePresetSamples() {
  State.presetDataURLs.fruits = createFruitsSample();
  State.presetDataURLs.spectrum = createSpectrumSample();
  State.presetDataURLs.balloons = createBalloonsSample();
  State.presetDataURLs.flowers = createFlowersSample();
}

// --- Event Listeners Setup ---
function setupEventListeners() {
  // 1. Drag and Drop events
  DOM.dropZone.addEventListener('click', (e) => {
    if (e.target === DOM.fileInput) return;
    DOM.fileInput.click();
  });
  DOM.fileInput.addEventListener('click', (e) => e.stopPropagation());
  DOM.fileInput.addEventListener('change', handleFileSelect);
  
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => e.preventDefault());
  
  DOM.dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    DOM.dropZone.classList.add('dragover');
  });
  
  DOM.dropZone.addEventListener('dragleave', () => {
    DOM.dropZone.classList.remove('dragover');
  });
  
  DOM.dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    DOM.dropZone.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
      loadImageFromFile(e.dataTransfer.files[0]);
    }
  });

  // Paste handler (clipboard)
  window.addEventListener('paste', (e) => {
    const clipboardData = e.clipboardData || (e.originalEvent && e.originalEvent.clipboardData);
    if (!clipboardData || !clipboardData.items) return;
    
    const items = clipboardData.items;
    for (let index in items) {
      const item = items[index];
      if (item.kind === 'file' && item.type.indexOf('image/') !== -1) {
        const blob = item.getAsFile();
        loadImageFromFile(blob);
      }
    }
  });

  // 2. Presets buttons
  DOM.presetBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      DOM.presetBtns.forEach(b => b.classList.remove('active'));
      const btnTarget = e.currentTarget;
      btnTarget.classList.add('active');
      loadPreset(btnTarget.dataset.sample);
    });
  });

  // 3. Vision Deficiency Mode Selection
  DOM.visionCards.forEach(card => {
    const radio = card.querySelector('input[type="radio"]');
    radio.addEventListener('change', () => {
      DOM.visionCards.forEach(c => c.classList.remove('active'));
      if (radio.checked) {
        card.classList.add('active');
        setVisionMode(radio.value);
      }
    });
  });

  // 4. Severity Slider
  DOM.severitySlider.addEventListener('input', (e) => {
    State.severity = parseFloat(e.target.value) / 100;
    DOM.severityDisplay.textContent = `${e.target.value}%`;
    updateSimulation();
  });

  // 5. Comparison view button tabs
  DOM.compareBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      DOM.compareBtns.forEach(b => b.classList.remove('active'));
      const btnTarget = e.currentTarget;
      btnTarget.classList.add('active');
      setCompareMode(btnTarget.dataset.mode);
    });
  });

  // 6. Split Slider Dragger
  setupSplitSliderDrag();

  // 7. Interactive Stage Zoom and Pan
  setupZoomAndPan();

  // 8. Eyedropper Toggle
  DOM.btnEyedropper.addEventListener('click', toggleEyedropper);

  // 9. Zoom buttons
  DOM.btnZoomIn.addEventListener('click', () => zoom(0.2));
  DOM.btnZoomOut.addEventListener('click', () => zoom(-0.2));
  DOM.btnZoomReset.addEventListener('click', resetZoomPan);

  // 10. Downloads
  DOM.btnDownloadSim.addEventListener('click', downloadSimulatedImage);
  DOM.btnDownloadComp.addEventListener('click', downloadComparisonImage);
  
  // 11. Hover Toggle stage hover listeners
  setupHoverToggleInteraction();
  
  // Handle window resizing
  window.addEventListener('resize', () => {
    if (State.currentImage) {
      setTimeout(alignSplitImages, 100);
    }
  });
}

// --- Image Loading ---
function handleFileSelect(e) {
  if (e.target.files.length > 0) {
    loadImageFromFile(e.target.files[0]);
  }
}

function loadImageFromFile(file) {
  if (!file.type.match('image.*')) {
    alert('Please select an image file (PNG, JPG, WEBP).');
    return;
  }
  
  State.currentImageName = file.name.split('.')[0];
  
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => processAndSetImage(img);
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function loadPreset(name) {
  State.currentImageName = `sample-${name}`;
  const dataURL = State.presetDataURLs[name];
  if (dataURL) {
    const img = new Image();
    img.onload = () => processAndSetImage(img);
    img.src = dataURL;
    
    // Make sure preset button shows as active (e.g. if loaded via code)
    DOM.presetBtns.forEach(btn => {
      if (btn.dataset.sample === name) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }
}

function processAndSetImage(img) {
  // Let's cap the image size at 1600px max dimension for optimal browser performance.
  const maxDim = 1600;
  let w = img.naturalWidth;
  let h = img.naturalHeight;
  
  if (w > maxDim || h > maxDim) {
    if (w > h) {
      h = Math.round((h * maxDim) / w);
      w = maxDim;
    } else {
      w = Math.round((w * maxDim) / h);
      h = maxDim;
    }
    
    // Draw onto canvas to resize
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    
    const resizedImg = new Image();
    resizedImg.onload = () => {
      State.currentImage = resizedImg;
      displayLoadedImage();
    };
    resizedImg.src = canvas.toDataURL();
  } else {
    State.currentImage = img;
    displayLoadedImage();
  }
}

function displayLoadedImage() {
  const img = State.currentImage;
  
  // Set images src
  DOM.imgSplitOriginal.src = img.src;
  DOM.imgSplitSimulated.src = img.src;
  DOM.imgSideOriginal.src = img.src;
  DOM.imgSideSimulated.src = img.src;
  DOM.imgHover.src = img.src;
  
  // Set hidden canvas size for pixel manipulation
  DOM.hiddenCanvas.width = img.naturalWidth;
  DOM.hiddenCanvas.height = img.naturalHeight;
  const ctx = DOM.hiddenCanvas.getContext('2d');
  ctx.drawImage(img, 0, 0);
  
  // Set dims label
  DOM.imageDimsLabel.textContent = `${img.naturalWidth} × ${img.naturalHeight} px`;
  
  // Remove empty state
  DOM.emptyState.classList.remove('visible');
  
  // Reset zoom & pan, then align layout
  resetZoomPan();
  
  // Enable download buttons
  DOM.btnDownloadSim.disabled = false;
  DOM.btnDownloadComp.disabled = false;
  
  // Align Split Images sizing
  setTimeout(alignSplitImages, 10);
}

// --- Split Screen Sizing & Alignment ---
/**
 * In Split viewport, we must guarantee the original and simulated images
 * are scaled and positioned identically inside their stages.
 */
function alignSplitImages() {
  if (!State.currentImage || State.compareMode !== 'split') return;
  
  const stageW = DOM.stageSplit.clientWidth;
  const stageH = DOM.stageSplit.clientHeight;
  const imgW = State.currentImage.naturalWidth;
  const imgH = State.currentImage.naturalHeight;
  
  // Calculate contained image dimensions (object-fit: contain emulation)
  const ratio = Math.min(stageW / imgW, stageH / imgH);
  const fitW = Math.round(imgW * ratio);
  const fitH = Math.round(imgH * ratio);
  
  const leftOffset = Math.round((stageW - fitW) / 2);
  const topOffset = Math.round((stageH - fitH) / 2);
  
  // Original Wrapper positioning
  const origWrapper = DOM.stageSplit.querySelector('.original-wrapper');
  origWrapper.style.left = `${leftOffset}px`;
  origWrapper.style.top = `${topOffset}px`;
  origWrapper.style.width = `${fitW}px`;
  origWrapper.style.height = `${fitH}px`;
  
  // Original Image inside
  DOM.imgSplitOriginal.style.width = `${fitW}px`;
  DOM.imgSplitOriginal.style.height = `${fitH}px`;
  
  // Simulated Wrapper positioning (starts at leftOffset but height fitH)
  DOM.splitSimulatedContainer.style.top = `${topOffset}px`;
  DOM.splitSimulatedContainer.style.height = `${fitH}px`;
  
  // Simulated Image inside (width fitW, height fitH)
  DOM.imgSplitSimulated.style.width = `${fitW}px`;
  DOM.imgSplitSimulated.style.height = `${fitH}px`;
  DOM.imgSplitSimulated.style.top = `0px`;
  
  // Adjust clip position based on current handle position
  updateSplitHandlePosition();
}

function updateSplitHandlePosition() {
  if (!State.currentImage || State.compareMode !== 'split') return;
  
  const handleX = parseFloat(DOM.splitHandle.style.left) || 50; // default 50%
  const stageW = DOM.stageSplit.clientWidth;
  
  const origWrapper = DOM.stageSplit.querySelector('.original-wrapper');
  const fitW = origWrapper.clientWidth;
  const leftOffset = parseFloat(origWrapper.style.left) || 0;
  
  // Translate handle position (percentage of stageW) into relative pixel offset of the image
  const handlePixelX = (handleX / 100) * stageW;
  const imageRelativeX = Math.max(0, Math.min(fitW, handlePixelX - leftOffset));
  
  // Position the simulated wrapper to start at the split line and span to the right edge of the image
  DOM.splitSimulatedContainer.style.left = `${leftOffset + imageRelativeX}px`;
  DOM.splitSimulatedContainer.style.width = `${fitW - imageRelativeX}px`;
  
  // Offset the simulated image inside to align it perfectly with the original image
  DOM.imgSplitSimulated.style.left = `${-imageRelativeX}px`;
}

function setupSplitSliderDrag() {
  let isDragging = false;
  
  const onDrag = (clientX) => {
    const rect = DOM.stageSplit.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    
    DOM.splitHandle.style.left = `${percentage}%`;
    updateSplitHandlePosition();
  };
  
  const startDrag = (e) => {
    if (State.eyedropperActive) return; // Prevent slider drag while eyedropping
    isDragging = true;
    e.preventDefault();
  };
  
  DOM.splitHandle.addEventListener('mousedown', startDrag);
  DOM.splitHandle.addEventListener('touchstart', (e) => {
    if (State.eyedropperActive) return;
    isDragging = true;
    onDrag(e.touches[0].clientX);
  });
  
  window.addEventListener('mousemove', (e) => {
    if (isDragging) {
      onDrag(e.clientX);
    }
  });
  
  window.addEventListener('touchmove', (e) => {
    if (isDragging && e.touches.length > 0) {
      onDrag(e.touches[0].clientX);
    }
  });
  
  window.addEventListener('mouseup', () => isDragging = false);
  window.addEventListener('touchend', () => isDragging = false);
}

// --- Hover Toggle Viewport Interactions ---
function setupHoverToggleInteraction() {
  const stage = DOM.stageHover;
  
  const showOriginal = () => {
    if (!State.currentImage || State.compareMode !== 'hover') return;
    DOM.imgHover.classList.remove('simulated-filtered');
    DOM.hoverStateLabel.textContent = "Original";
    DOM.hoverStateLabel.style.borderColor = "var(--success-color)";
  };
  
  const showSimulated = () => {
    if (!State.currentImage || State.compareMode !== 'hover') return;
    DOM.imgHover.classList.add('simulated-filtered');
    
    // Set appropriate label based on vision mode
    const modeName = State.currentVisionMode.charAt(0).toUpperCase() + State.currentVisionMode.slice(1);
    DOM.hoverStateLabel.textContent = modeName;
    DOM.hoverStateLabel.style.borderColor = "var(--border-color)";
  };
  
  stage.addEventListener('mouseenter', showOriginal);
  stage.addEventListener('mouseleave', showSimulated);
  
  stage.addEventListener('touchstart', (e) => {
    e.preventDefault();
    showOriginal();
  });
  stage.addEventListener('touchend', showSimulated);
}

// --- Vision Deficiency Selection ---
function setVisionMode(mode) {
  State.currentVisionMode = mode;
  
  // Show/Hide severity slider
  if (mode === 'normal') {
    DOM.severityContainer.classList.add('disabled');
    DOM.severitySlider.disabled = true;
  } else {
    DOM.severityContainer.classList.remove('disabled');
    DOM.severitySlider.disabled = false;
  }
  
  // Update educational panel active state
  DOM.eduStates.forEach(box => {
    if (box.dataset.vision === mode) {
      box.classList.add('active');
    } else {
      box.classList.remove('active');
    }
  });
  
  // Update dynamic labels
  const modeName = mode.charAt(0).toUpperCase() + mode.slice(1);
  DOM.splitSimLabel.textContent = modeName === 'Normal' ? 'Simulated' : modeName;
  DOM.sideSimLabel.textContent = modeName === 'Normal' ? 'Simulated' : modeName;
  DOM.hoverStateLabel.textContent = modeName;
  DOM.simSpectrumLabel.textContent = modeName === 'Normal' ? 'Simulated' : modeName;
  
  updateSimulation();
}

function updateSimulation() {
  const matrix = getMatrixForCVD(State.currentVisionMode, State.severity);
  
  // Format matrix array into space-separated string for feColorMatrix
  const matrixString = matrix.join(' ');
  DOM.cvdMatrix.setAttribute('values', matrixString);
  
  // Force SVG filter redraw in some webkit engines by toggling display
  const svg = document.getElementById('cvd-filters-svg');
  if (svg) {
    const parent = svg.parentNode;
    parent.removeChild(svg);
    parent.appendChild(svg);
  }
  
  // Update eyedropper overlay if open
  if (State.eyedropperActive && lastMousePos) {
    updateEyedropperColor(lastMousePos);
  }
}

// Helper to interpolate matrices based on severity
function getMatrixForCVD(mode, severity) {
  const target = CVD_MATRICES[mode];
  if (!target) return IDENTITY_MATRIX;
  
  const result = [];
  for (let i = 0; i < 20; i++) {
    // Lerp matrix values between identity and target dichromat
    result.push((1 - severity) * IDENTITY_MATRIX[i] + severity * target[i]);
  }
  return result;
}

// --- Comparison View Mode Selection ---
function setCompareMode(mode) {
  State.compareMode = mode;
  
  // Toggle viewport visibility
  DOM.viewportSplit.classList.toggle('active', mode === 'split');
  DOM.viewportSide.classList.toggle('active', mode === 'side');
  DOM.viewportHover.classList.toggle('active', mode === 'hover');
  
  // Align images in Split View specifically
  if (mode === 'split') {
    setTimeout(alignSplitImages, 50);
  }
  
  // Reapply zoom transforms
  applyZoomPanTransforms();
}

// --- Zoom & Pan Logic ---
function setupZoomAndPan() {
  const stages = [DOM.stageSplit, DOM.stageSideOriginal, DOM.stageSideSimulated, DOM.stageHover];
  
  stages.forEach(stage => {
    // Scroll Wheel Zoom
    stage.addEventListener('wheel', (e) => {
      if (!State.currentImage || State.eyedropperActive) return;
      e.preventDefault();
      
      const zoomFactor = e.deltaY < 0 ? 0.2 : -0.2;
      zoom(zoomFactor);
    }, { passive: false });
    
    // Drag to Pan Mouse events
    stage.addEventListener('mousedown', (e) => {
      if (!State.currentImage || State.eyedropperActive || e.button !== 0) return;
      State.isDraggingStage = true;
      State.dragStart = { x: e.clientX, y: e.clientY };
      State.lastPanOffset = { ...State.panOffset };
      stage.style.cursor = 'grabbing';
      e.preventDefault();
    });
  });
  
  window.addEventListener('mousemove', (e) => {
    if (!State.isDraggingStage) return;
    
    const dx = e.clientX - State.dragStart.x;
    const dy = e.clientY - State.dragStart.y;
    
    State.panOffset.x = State.lastPanOffset.x + dx;
    State.panOffset.y = State.lastPanOffset.y + dy;
    
    // Limit panning boundary
    clampPanOffset();
    
    applyZoomPanTransforms();
  });
  
  window.addEventListener('mouseup', () => {
    if (State.isDraggingStage) {
      State.isDraggingStage = false;
      const stages = [DOM.stageSplit, DOM.stageSideOriginal, DOM.stageSideSimulated, DOM.stageHover];
      stages.forEach(s => s.style.cursor = '');
    }
  });
}

function zoom(factor) {
  const prevZoom = State.zoomLevel;
  State.zoomLevel = Math.max(1.0, Math.min(5.0, State.zoomLevel + factor));
  
  if (State.zoomLevel === 1.0) {
    State.panOffset = { x: 0, y: 0 };
  } else if (prevZoom !== State.zoomLevel) {
    // Keep pan centered by scaling previous pans proportionately
    State.panOffset.x = (State.panOffset.x * State.zoomLevel) / prevZoom;
    State.panOffset.y = (State.panOffset.y * State.zoomLevel) / prevZoom;
    clampPanOffset();
  }
  
  applyZoomPanTransforms();
}

function resetZoomPan() {
  State.zoomLevel = 1.0;
  State.panOffset = { x: 0, y: 0 };
  applyZoomPanTransforms();
}

function clampPanOffset() {
  if (!State.currentImage) return;
  
  const stage = DOM.workbench;
  const stageW = stage.clientWidth;
  const stageH = stage.clientHeight;
  
  // Maximum distance we allow user to slide image is proportional to zoom scale
  const maxXPanning = (stageW * (State.zoomLevel - 1)) / 2;
  const maxYPanning = (stageH * (State.zoomLevel - 1)) / 2;
  
  State.panOffset.x = Math.max(-maxXPanning, Math.min(maxXPanning, State.panOffset.x));
  State.panOffset.y = Math.max(-maxYPanning, Math.min(maxYPanning, State.panOffset.y));
}

function applyZoomPanTransforms() {
  if (!State.currentImage) return;
  
  const transformString = `translate(${State.panOffset.x}px, ${State.panOffset.y}px) scale(${State.zoomLevel})`;
  
  // Apply to all image wrappers or image elements depending on mode
  if (State.compareMode === 'split') {
    // In Split view, apply to the image wrappers to keep them and the slider aligned
    const origWrapper = DOM.stageSplit.querySelector('.original-wrapper');
    origWrapper.style.transform = transformString;
    DOM.splitSimulatedContainer.style.transform = transformString;
    
    // Important: We must readjust the split offset calculation because scales shifts position
    alignSplitImages();
  } else if (State.compareMode === 'side') {
    // Side by side zoom is synchronized
    DOM.imgSideOriginal.style.transform = transformString;
    DOM.imgSideSimulated.style.transform = transformString;
  } else if (State.compareMode === 'hover') {
    DOM.imgHover.style.transform = transformString;
  }
}

// --- Eyedropper / Color Picker Tool ---
let lastMousePos = null;

function toggleEyedropper() {
  if (!State.currentImage) return;
  
  State.eyedropperActive = !State.eyedropperActive;
  DOM.btnEyedropper.classList.toggle('active', State.eyedropperActive);
  DOM.workbench.classList.toggle('eyedropper-active', State.eyedropperActive);
  
  if (!State.eyedropperActive) {
    DOM.eyedropperTooltip.style.display = 'none';
    lastMousePos = null;
  }
  
  // Set stage hover pointer events
  const stages = [DOM.stageSplit, DOM.stageSideOriginal, DOM.stageSideSimulated, DOM.stageHover];
  stages.forEach(s => {
    s.removeEventListener('mousemove', handleEyedropperMove);
    s.removeEventListener('mouseleave', handleEyedropperLeave);
    
    if (State.eyedropperActive) {
      s.addEventListener('mousemove', handleEyedropperMove);
      s.addEventListener('mouseleave', handleEyedropperLeave);
    }
  });
}

function handleEyedropperMove(e) {
  lastMousePos = e;
  updateEyedropperColor(e);
}

function handleEyedropperLeave() {
  DOM.eyedropperTooltip.style.display = 'none';
}

function updateEyedropperColor(e) {
  // Determine which image is hovered
  let imgElement = null;
  
  if (State.compareMode === 'split') {
    // Check if mouse is on left (original) or right (simulated) of slider handle
    const rect = DOM.stageSplit.getBoundingClientRect();
    const handleX = parseFloat(DOM.splitHandle.style.left) || 50;
    const clickX = e.clientX - rect.left;
    const splitLineX = (handleX / 100) * rect.width;
    
    if (clickX < splitLineX) {
      imgElement = DOM.imgSplitOriginal;
    } else {
      imgElement = DOM.imgSplitSimulated;
    }
  } else if (State.compareMode === 'side') {
    // Check which stage container the cursor is in
    const rectOrig = DOM.stageSideOriginal.getBoundingClientRect();
    if (e.clientX >= rectOrig.left && e.clientX <= rectOrig.right &&
        e.clientY >= rectOrig.top && e.clientY <= rectOrig.bottom) {
      imgElement = DOM.imgSideOriginal;
    } else {
      imgElement = DOM.imgSideSimulated;
    }
  } else if (State.compareMode === 'hover') {
    imgElement = DOM.imgHover;
  }
  
  if (!imgElement) return;
  
  const rect = imgElement.getBoundingClientRect();
  const relX = (e.clientX - rect.left) / rect.width;
  const relY = (e.clientY - rect.top) / rect.height;
  
  // Check if cursor is actually inside the image pixels boundaries
  if (relX < 0 || relX > 1 || relY < 0 || relY > 1) {
    DOM.eyedropperTooltip.style.display = 'none';
    return;
  }
  
  const img = State.currentImage;
  const px = Math.floor(relX * img.naturalWidth);
  const py = Math.floor(relY * img.naturalHeight);
  
  // Fetch original pixel color from hidden canvas
  const ctx = DOM.hiddenCanvas.getContext('2d');
  const pixel = ctx.getImageData(px, py, 1, 1).data;
  
  if (pixel[3] === 0) {
    // Alpha is transparent
    DOM.eyedropperTooltip.style.display = 'none';
    return;
  }
  
  const r = pixel[0];
  const g = pixel[1];
  const b = pixel[2];
  
  const origHex = rgbToHex(r, g, b);
  const origRgb = `rgb(${r}, ${g}, ${b})`;
  
  // Calculate simulated color mathematically using current matrix
  const m = getMatrixForCVD(State.currentVisionMode, State.severity);
  const sim = applyColorMatrix(r, g, b, m);
  const simHex = rgbToHex(sim.r, sim.g, sim.b);
  const simRgb = `rgb(${sim.r}, ${sim.g}, ${sim.b})`;
  
  // Update tooltip content
  DOM.pickerOrigSwatch.style.backgroundColor = origHex;
  DOM.pickerOrigHex.textContent = origHex.toUpperCase();
  DOM.pickerOrigRgb.textContent = origRgb;
  
  DOM.pickerSimSwatch.style.backgroundColor = simHex;
  DOM.pickerSimHex.textContent = simHex.toUpperCase();
  DOM.pickerSimRgb.textContent = simRgb;
  
  DOM.pickerCoords.textContent = `Pixel coordinates: X=${px}, Y=${py}`;
  
  // Position tooltip relative to workbench container
  const benchRect = DOM.workbench.getBoundingClientRect();
  const tooltipW = DOM.eyedropperTooltip.offsetWidth || 230;
  const tooltipH = DOM.eyedropperTooltip.offsetHeight || 135;
  
  let tooltipX = e.clientX - benchRect.left + 15;
  let tooltipY = e.clientY - benchRect.top - tooltipH - 15;
  
  // Check collision bounds
  if (tooltipX + tooltipW > benchRect.width) {
    tooltipX = e.clientX - benchRect.left - tooltipW - 15;
  }
  if (tooltipY < 0) {
    tooltipY = e.clientY - benchRect.top + 15;
  }
  
  DOM.eyedropperTooltip.style.left = `${tooltipX}px`;
  DOM.eyedropperTooltip.style.top = `${tooltipY}px`;
  DOM.eyedropperTooltip.style.display = 'flex';
}

// Color calculations
function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(x => {
    const hex = x.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

function applyColorMatrix(r, g, b, m) {
  const nr = m[0]*r + m[1]*g + m[2]*b + m[4]*255;
  const ng = m[5]*r + m[6]*g + m[7]*b + m[9]*255;
  const nb = m[10]*r + m[11]*g + m[12]*b + m[14]*255;
  
  return {
    r: Math.round(Math.max(0, Math.min(255, nr))),
    g: Math.round(Math.max(0, Math.min(255, ng))),
    b: Math.round(Math.max(0, Math.min(255, nb)))
  };
}

// --- Image Downloading / Canvas Export ---

/**
 * Download only the simulated image
 */
function downloadSimulatedImage() {
  if (!State.currentImage) return;
  
  const w = State.currentImage.naturalWidth;
  const h = State.currentImage.naturalHeight;
  
  DOM.exportCanvas.width = w;
  DOM.exportCanvas.height = h;
  const ctx = DOM.exportCanvas.getContext('2d');
  
  // Draw original image
  ctx.drawImage(State.currentImage, 0, 0);
  
  // If not Normal mode, apply pixel matrix manipulation
  if (State.currentVisionMode !== 'normal') {
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const m = getMatrixForCVD(State.currentVisionMode, State.severity);
    
    // Pixel level loop
    const len = data.length;
    for (let i = 0; i < len; i += 4) {
      const r = data[i];
      const g = data[i+1];
      const b = data[i+2];
      
      const nr = m[0]*r + m[1]*g + m[2]*b + m[4]*255;
      const ng = m[5]*r + m[6]*g + m[7]*b + m[9]*255;
      const nb = m[10]*r + m[11]*g + m[12]*b + m[14]*255;
      
      data[i] = nr < 0 ? 0 : (nr > 255 ? 255 : nr);
      data[i+1] = ng < 0 ? 0 : (ng > 255 ? 255 : ng);
      data[i+2] = nb < 0 ? 0 : (nb > 255 ? 255 : nb);
    }
    ctx.putImageData(imgData, 0, 0);
  }
  
  // Trigger file download
  const formatName = State.currentVisionMode.toLowerCase();
  const severityPercent = Math.round(State.severity * 100);
  const fileName = `varna-drishti-${State.currentImageName}-${formatName}-${severityPercent}%.png`;
  
  const link = document.createElement('a');
  link.download = fileName;
  link.href = DOM.exportCanvas.toDataURL('image/png');
  link.click();
}

/**
 * Download a beautifully arranged side-by-side comparison board
 */
function downloadComparisonImage() {
  if (!State.currentImage) return;
  
  const imgW = State.currentImage.naturalWidth;
  const imgH = State.currentImage.naturalHeight;
  
  // Border pad values
  const pad = 30;
  const textSpaceTop = 80;
  const textSpaceBottom = 50;
  
  // Final Canvas Dimensions
  const canvasW = imgW * 2 + pad * 3;
  const canvasH = imgH + textSpaceTop + textSpaceBottom;
  
  DOM.exportCanvas.width = canvasW;
  DOM.exportCanvas.height = canvasH;
  const ctx = DOM.exportCanvas.getContext('2d');
  
  // Fill solid white background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvasW, canvasH);
  
  // Draw light border outline
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, canvasW - 12, canvasH - 12);
  
  // Title Text
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 28px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('VARNA DRISHTI - COLOR VISION COMPARISON', canvasW / 2, 45);
  
  // 1. Draw Original Image (Left panel)
  const leftX = pad;
  const topY = textSpaceTop;
  ctx.drawImage(State.currentImage, leftX, topY);
  
  // Label under Original
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 16px Inter, sans-serif';
  ctx.fillText('ORIGINAL (TRICHROMACY)', leftX + imgW/2, topY + imgH + 28);
  
  // 2. Generate simulated image pixels
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = imgW;
  tempCanvas.height = imgH;
  const tempCtx = tempCanvas.getContext('2d');
  tempCtx.drawImage(State.currentImage, 0, 0);
  
  if (State.currentVisionMode !== 'normal') {
    const imgData = tempCtx.getImageData(0, 0, imgW, imgH);
    const data = imgData.data;
    const m = getMatrixForCVD(State.currentVisionMode, State.severity);
    const len = data.length;
    
    for (let i = 0; i < len; i += 4) {
      const r = data[i];
      const g = data[i+1];
      const b = data[i+2];
      
      const nr = m[0]*r + m[1]*g + m[2]*b + m[4]*255;
      const ng = m[5]*r + m[6]*g + m[7]*b + m[9]*255;
      const nb = m[10]*r + m[11]*g + m[12]*b + m[14]*255;
      
      data[i] = nr < 0 ? 0 : (nr > 255 ? 255 : nr);
      data[i+1] = ng < 0 ? 0 : (ng > 255 ? 255 : ng);
      data[i+2] = nb < 0 ? 0 : (nb > 255 ? 255 : nb);
    }
    tempCtx.putImageData(imgData, 0, 0);
  }
  
  // Draw Simulated Image (Right panel)
  const rightX = imgW + pad * 2;
  ctx.drawImage(tempCanvas, rightX, topY);
  
  // Label under Simulated
  const modeName = State.currentVisionMode.toUpperCase();
  const severityPercent = Math.round(State.severity * 100);
  ctx.fillText(`SIMULATED: ${modeName} (${severityPercent}%)`, rightX + imgW/2, topY + imgH + 28);
  
  // Footer branding
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px Inter, sans-serif';
  ctx.fillText('varna-drishti-simulator.web.app • Designed for accessibility awareness', canvasW / 2, canvasH - 20);
  
  // Trigger file download
  const formatName = State.currentVisionMode.toLowerCase();
  const fileName = `varna-drishti-comparison-${State.currentImageName}-${formatName}-${severityPercent}%.png`;
  
  const link = document.createElement('a');
  link.download = fileName;
  link.href = DOM.exportCanvas.toDataURL('image/png');
  link.click();
}

// --- Dynamic Sample Image Generators ---

function createFruitsSample() {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');
  
  // Background Wall
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 400);
  wallGrad.addColorStop(0, '#f8fafc');
  wallGrad.addColorStop(1, '#e2e8f0');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, 800, 400);
  
  // Table Surface
  const tableGrad = ctx.createLinearGradient(0, 400, 0, 600);
  tableGrad.addColorStop(0, '#e2e8f0');
  tableGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = tableGrad;
  ctx.fillRect(0, 400, 800, 200);
  
  // Table edge shadow line
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(0, 400, 800, 6);
  
  // Basket shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
  ctx.beginPath();
  ctx.ellipse(400, 440, 240, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  
  // Draw Basket Back Rim
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.ellipse(400, 400, 210, 45, 0, 0, Math.PI * 2);
  ctx.stroke();
  
  // Fruit elements data
  const fruits = [
    // Bananas (back)
    { type: 'banana', x: 440, y: 340, r: 0, color: '#facc15' },
    { type: 'banana', x: 460, y: 350, r: 0, color: '#eab308' },
    
    // Grapes
    { type: 'grape', x: 300, y: 360, r: 18, color: '#84cc16' },
    { type: 'grape', x: 320, y: 375, r: 18, color: '#a3e635' },
    { type: 'grape', x: 285, y: 380, r: 18, color: '#65a30d' },
    { type: 'grape', x: 305, y: 395, r: 18, color: '#4d7c0f' },
    { type: 'grape', x: 270, y: 390, r: 18, color: '#84cc16' },
    
    // Oranges
    { type: 'orange', x: 500, y: 400, r: 46, color: '#f97316' },
    { type: 'orange', x: 260, y: 420, r: 42, color: '#fb923c' },
    
    // Apples
    { type: 'apple', x: 360, y: 400, r: 48, color: '#ef4444' },
    { type: 'apple', x: 440, y: 410, r: 50, color: '#dc2626' },
    
    // Blueberries (front)
    { type: 'berry', x: 340, y: 450, r: 10, color: '#1e3a8a' },
    { type: 'berry', x: 356, y: 460, r: 11, color: '#2563eb' },
    { type: 'berry', x: 326, y: 458, r: 9, color: '#1d4ed8' },
    { type: 'berry', x: 450, y: 462, r: 12, color: '#1e3a8a' },
    { type: 'berry', x: 470, y: 455, r: 10, color: '#2563eb' },
    
    // Strawberries (front)
    { type: 'strawberry', x: 400, y: 465, r: 18, color: '#f43f5e' },
    { type: 'strawberry', x: 380, y: 455, r: 16, color: '#e11d48' }
  ];
  
  // Draw fruits
  fruits.forEach(f => {
    ctx.save();
    if (f.type === 'grape') {
      const grad = ctx.createRadialGradient(f.x - 5, f.y - 5, 2, f.x, f.y, f.r);
      grad.addColorStop(0, '#e9f5db');
      grad.addColorStop(0.3, f.color);
      grad.addColorStop(1, '#3f6212');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI*2);
      ctx.fill();
    } else if (f.type === 'banana') {
      ctx.strokeStyle = f.color;
      ctx.lineWidth = 26;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(f.x, f.y + 20, 65, Math.PI * 1.1, Math.PI * 1.7);
      ctx.stroke();
      
      // Black banana tips
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(f.x, f.y + 20, 65, Math.PI * 1.1, Math.PI * 1.12);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(f.x, f.y + 20, 65, Math.PI * 1.68, Math.PI * 1.7);
      ctx.stroke();
    } else if (f.type === 'orange') {
      const grad = ctx.createRadialGradient(f.x - 10, f.y - 10, 5, f.x, f.y, f.r);
      grad.addColorStop(0, '#ffedd5');
      grad.addColorStop(0.2, f.color);
      grad.addColorStop(1, '#ea580c');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI*2);
      ctx.fill();
      
      // Textured dots
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      for (let i = 0; i < 20; i++) {
        const ang = Math.random() * Math.PI * 2;
        const d = Math.random() * (f.r - 6);
        ctx.beginPath();
        ctx.arc(f.x + Math.cos(ang)*d, f.y + Math.sin(ang)*d, 1.2, 0, Math.PI*2);
        ctx.fill();
      }
    } else if (f.type === 'apple') {
      const grad = ctx.createRadialGradient(f.x - 10, f.y - 12, 5, f.x, f.y, f.r);
      grad.addColorStop(0, '#fecaca');
      grad.addColorStop(0.3, f.color);
      grad.addColorStop(1, '#991b1b');
      ctx.fillStyle = grad;
      
      // Draw double lobes for apple
      ctx.beginPath();
      ctx.arc(f.x - 6, f.y, f.r - 2, 0, Math.PI*2);
      ctx.arc(f.x + 6, f.y, f.r - 2, 0, Math.PI*2);
      ctx.fill();
      
      // Stem
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y - f.r + 6);
      ctx.quadraticCurveTo(f.x + 8, f.y - f.r - 12, f.x + 12, f.y - f.r - 8);
      ctx.stroke();
      
      // Shiny reflection
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.ellipse(f.x - 12, f.y - 12, 8, 4, Math.PI/4, 0, Math.PI*2);
      ctx.fill();
    } else if (f.type === 'berry') {
      const grad = ctx.createRadialGradient(f.x - 2, f.y - 2, 1, f.x, f.y, f.r);
      grad.addColorStop(0, '#dbeafe');
      grad.addColorStop(0.4, f.color);
      grad.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI*2);
      ctx.fill();
    } else if (f.type === 'strawberry') {
      // Body shape
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.moveTo(f.x - f.r, f.y - 4);
      ctx.quadraticCurveTo(f.x - f.r + 4, f.y + f.r, f.x, f.y + f.r + 6);
      ctx.quadraticCurveTo(f.x + f.r - 4, f.y + f.r, f.x + f.r, f.y - 4);
      ctx.quadraticCurveTo(f.x, f.y - f.r, f.x - f.r, f.y - 4);
      ctx.fill();
      
      // Seeds
      ctx.fillStyle = '#fef08a';
      for (let rIdx = 0; rIdx < 5; rIdx++) {
        for (let cIdx = -rIdx; cIdx <= rIdx; cIdx++) {
          ctx.beginPath();
          ctx.arc(f.x + cIdx * 5, f.y - 4 + rIdx * 5, 0.8, 0, Math.PI*2);
          ctx.fill();
        }
      }
      
      // Green Leaf crown
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.moveTo(f.x - 8, f.y - f.r + 2);
      ctx.lineTo(f.x, f.y - f.r - 4);
      ctx.lineTo(f.x + 8, f.y - f.r + 2);
      ctx.lineTo(f.x, f.y - f.r + 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  });
  
  // Draw Basket Front Rim
  ctx.save();
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 14;
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.ellipse(400, 400, 210, 45, 0, 0, Math.PI, false);
  ctx.quadraticCurveTo(550, 460, 480, 500);
  ctx.quadraticCurveTo(400, 520, 320, 500);
  ctx.quadraticCurveTo(250, 460, 190, 400);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  
  // Draw woven lines
  ctx.strokeStyle = 'rgba(69, 26, 3, 0.25)';
  ctx.lineWidth = 4;
  for (let xOffset = 210; xOffset <= 590; xOffset += 25) {
    ctx.beginPath();
    ctx.moveTo(xOffset, 405);
    ctx.quadraticCurveTo(400 + (xOffset - 400) * 0.7, 460, 400 + (xOffset - 400) * 0.55, 510);
    ctx.stroke();
  }
  
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.ellipse(400, 400, 210, 45, 0, 0, Math.PI, false);
  ctx.stroke();
  ctx.restore();
  
  return canvas.toDataURL();
}

function createSpectrumSample() {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');
  
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 800, 600);
  
  ctx.strokeStyle = '#f1f5f9';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 790, 590);
  
  // Title
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 24px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Varna Drishti Color Test Chart', 400, 45);
  
  // Greyscale Ramp
  ctx.font = 'bold 11px Inter, sans-serif';
  ctx.fillText('GREYSCALE LUMINANCE CALIBRATION RAMP', 400, 80);
  const steps = 11;
  const stepW = 55;
  const startX = 400 - (steps * stepW) / 2;
  for (let i = 0; i < steps; i++) {
    const val = Math.round((i / (steps - 1)) * 255);
    ctx.fillStyle = `rgb(${val}, ${val}, ${val})`;
    ctx.fillRect(startX + i * stepW, 95, stepW, 40);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.strokeRect(startX + i * stepW, 95, stepW, 40);
    
    ctx.fillStyle = val > 128 ? '#0f172a' : '#ffffff';
    ctx.font = '9px monospace';
    ctx.fillText(`${Math.round((i / (steps - 1)) * 100)}%`, startX + i * stepW + stepW/2, 120);
  }
  
  // Color Wheel
  const cx = 260;
  const cy = 360;
  const r = 125;
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 11px Inter, sans-serif';
  ctx.fillText('12-SEGMENT HUE WHEEL', cx, cy - r - 15);
  
  for (let i = 0; i < 12; i++) {
    const startA = (i * 30 * Math.PI) / 180;
    const endA = ((i + 1) * 30 * Math.PI) / 180;
    ctx.fillStyle = `hsl(${i * 30}, 100%, 50%)`;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, startA, endA);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, 45, 0, Math.PI*2);
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.stroke();
  
  // Color block grid
  const gx = 480;
  const gy = 230;
  const bw = 85;
  const bh = 55;
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 11px Inter, sans-serif';
  ctx.fillText('SATURATED PRIMARY & SECONDARY BLOCKS', gx + 130, gy - 15);
  
  const blocks = [
    { name: 'RED', c: '#ff0000', t: '#ffffff' },
    { name: 'YELLOW', c: '#ffff00', t: '#0f172a' },
    { name: 'GREEN', c: '#00ff00', t: '#0f172a' },
    { name: 'CYAN', c: '#00ffff', t: '#0f172a' },
    { name: 'BLUE', c: '#0000ff', t: '#ffffff' },
    { name: 'MAGENTA', c: '#ff00ff', t: '#ffffff' },
    { name: 'ORANGE', c: '#f97316', t: '#ffffff' },
    { name: 'PINK', c: '#f43f5e', t: '#ffffff' },
    { name: 'PURPLE', c: '#a855f7', t: '#ffffff' }
  ];
  
  blocks.forEach((b, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const bx = gx + col * (bw + 10);
    const by = gy + row * (bh + 10);
    
    ctx.fillStyle = b.c;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, bw, bh);
    
    ctx.fillStyle = b.t;
    ctx.font = 'bold 9px Inter, sans-serif';
    ctx.fillText(b.name, bx + bw/2, by + bh/2 + 4);
  });
  
  // Continuous Spectrum
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 11px Inter, sans-serif';
  ctx.fillText('CONTINUOUS VISIBLE LIGHT SPECTRUM', 400, 515);
  
  const specGrad = ctx.createLinearGradient(100, 0, 700, 0);
  specGrad.addColorStop(0, '#ff0000');
  specGrad.addColorStop(0.17, '#ffff00');
  specGrad.addColorStop(0.33, '#00ff00');
  specGrad.addColorStop(0.5, '#00ffff');
  specGrad.addColorStop(0.67, '#0000ff');
  specGrad.addColorStop(0.83, '#ff00ff');
  specGrad.addColorStop(1, '#ff0000');
  
  ctx.fillStyle = specGrad;
  ctx.fillRect(100, 530, 600, 25);
  ctx.strokeStyle = '#cbd5e1';
  ctx.strokeRect(100, 530, 600, 25);
  
  ctx.fillStyle = '#64748b';
  ctx.font = '8px monospace';
  const markers = ['700nm', '620nm', '560nm', '510nm', '460nm', '400nm'];
  markers.forEach((m, idx) => {
    const mx = 100 + (idx / (markers.length - 1)) * 600;
    ctx.fillText('|', mx, 565);
    ctx.fillText(m, mx, 575);
  });
  
  return canvas.toDataURL();
}

function createBalloonsSample() {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');
  
  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, 600);
  sky.addColorStop(0, '#60a5fa');
  sky.addColorStop(0.6, '#93c5fd');
  sky.addColorStop(1, '#bfdbfe');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 800, 600);
  
  // Sunburst
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(800, 0);
    ctx.lineTo(0, i * 120);
    ctx.lineTo(0, (i + 1) * 120);
    ctx.closePath();
    ctx.fill();
  }
  
  // Clouds
  function drawCloud(cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, Math.PI*2);
    ctx.arc(35, -8, 32, 0, Math.PI*2);
    ctx.arc(70, 0, 25, 0, Math.PI*2);
    ctx.arc(35, 12, 25, 0, Math.PI*2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  
  drawCloud(120, 120, 0.9);
  drawCloud(620, 160, 1.3);
  drawCloud(220, 460, 0.8);
  drawCloud(680, 420, 1.0);
  
  // Hot Air Balloon Drawer
  function drawBalloon(x, y, s, hue) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    
    // Basket ropes
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-12, 50);
    ctx.lineTo(-7, 70);
    ctx.moveTo(12, 50);
    ctx.lineTo(7, 70);
    ctx.stroke();
    
    // Basket
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-9, 70, 18, 14);
    ctx.strokeStyle = '#451a03';
    ctx.strokeRect(-9, 70, 18, 14);
    
    // Balloon Envelope Path
    ctx.beginPath();
    ctx.moveTo(0, -60);
    ctx.bezierCurveTo(-45, -60, -45, 10, -12, 50);
    ctx.lineTo(12, 50);
    ctx.bezierCurveTo(45, 10, 45, -60, 0, -60);
    ctx.closePath();
    ctx.clip();
    
    // Stripes
    const stripeCount = 6;
    const colors = [
      `hsl(${0+hue}, 100%, 55%)`,
      `hsl(${60+hue}, 100%, 50%)`,
      `hsl(${120+hue}, 100%, 45%)`,
      `hsl(${180+hue}, 100%, 45%)`,
      `hsl(${240+hue}, 100%, 55%)`,
      `hsl(${300+hue}, 100%, 55%)`
    ];
    
    const sw = 90;
    for (let i = 0; i < stripeCount; i++) {
      ctx.fillStyle = colors[i];
      const sx = -sw/2 + (i / stripeCount) * sw;
      const ex = -sw/2 + ((i + 1) / stripeCount) * sw;
      
      ctx.beginPath();
      ctx.moveTo(sx, -65);
      ctx.quadraticCurveTo(sx * 1.4, 0, sx * 0.4, 52);
      ctx.lineTo(ex * 0.4, 52);
      ctx.quadraticCurveTo(ex * 1.4, 0, ex, -65);
      ctx.closePath();
      ctx.fill();
    }
    
    // Shading
    const shad = ctx.createLinearGradient(-40, 0, 40, 0);
    shad.addColorStop(0, 'rgba(255,255,255,0.2)');
    shad.addColorStop(0.3, 'rgba(255,255,255,0.05)');
    shad.addColorStop(0.7, 'rgba(0,0,0,0)');
    shad.addColorStop(1, 'rgba(0,0,0,0.3)');
    ctx.fillStyle = shad;
    ctx.beginPath();
    ctx.moveTo(0, -60);
    ctx.bezierCurveTo(-45, -60, -45, 10, -12, 50);
    ctx.lineTo(12, 50);
    ctx.bezierCurveTo(45, 10, 45, -60, 0, -60);
    ctx.fill();
    
    ctx.restore();
  }
  
  // Draw several balloons
  drawBalloon(200, 240, 1.2, 0);   // Red dominant
  drawBalloon(480, 280, 1.6, 280); // Violet/pink dominant
  drawBalloon(620, 180, 0.75, 140); // Green/Cyan
  drawBalloon(320, 110, 0.55, 60);  // Yellow/Orange
  
  return canvas.toDataURL();
}

function createFlowersSample() {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');
  
  // Background
  const sky = ctx.createLinearGradient(0, 0, 0, 230);
  sky.addColorStop(0, '#fef3c7');
  sky.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 800, 230);
  
  const grass = ctx.createLinearGradient(0, 230, 0, 600);
  grass.addColorStop(0, '#4ade80');
  grass.addColorStop(1, '#166534');
  ctx.fillStyle = grass;
  ctx.fillRect(0, 230, 800, 370);
  
  // Sun
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(400, 120, 35, 0, Math.PI*2);
  ctx.fill();
  
  // Mountains
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.moveTo(0, 230);
  ctx.lineTo(200, 160);
  ctx.lineTo(380, 230);
  ctx.lineTo(580, 140);
  ctx.lineTo(800, 230);
  ctx.lineTo(800, 240);
  ctx.lineTo(0, 240);
  ctx.closePath();
  ctx.fill();
  
  // Flower helper
  function drawFlower(x, y, s, petalsC, centerC, type) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    
    // Stem
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(15, 60, -5, 160);
    ctx.stroke();
    
    // Leaves
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.ellipse(5, 70, 22, 6, Math.PI/4, 0, Math.PI*2);
    ctx.fill();
    
    if (type === 'sunflower') {
      ctx.fillStyle = petalsC;
      for (let i = 0; i < 12; i++) {
        ctx.rotate((30 * Math.PI) / 180);
        ctx.beginPath();
        ctx.ellipse(26, 0, 22, 7, 0, 0, Math.PI*2);
        ctx.fill();
      }
      ctx.fillStyle = centerC;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI*2);
      ctx.fill();
    } else if (type === 'poppy') {
      ctx.fillStyle = petalsC;
      for (let i = 0; i < 4; i++) {
        ctx.rotate((90 * Math.PI) / 180);
        ctx.beginPath();
        ctx.ellipse(20, 0, 24, 18, 0, 0, Math.PI*2);
        ctx.fill();
      }
      ctx.fillStyle = centerC;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI*2);
      ctx.fill();
    } else if (type === 'tulip') {
      ctx.fillStyle = petalsC;
      ctx.beginPath();
      ctx.moveTo(-16, -20);
      ctx.quadraticCurveTo(-20, 10, 0, 18);
      ctx.quadraticCurveTo(20, 10, 16, -20);
      ctx.quadraticCurveTo(8, -8, 0, -20);
      ctx.quadraticCurveTo(-8, -8, -16, -20);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'lavender') {
      ctx.fillStyle = petalsC;
      for (let i = 0; i < 7; i++) {
        const ly = -10 - i * 14;
        ctx.beginPath();
        ctx.ellipse(-8, ly, 8, 5, -Math.PI/6, 0, Math.PI*2);
        ctx.ellipse(8, ly, 8, 5, Math.PI/6, 0, Math.PI*2);
        ctx.ellipse(0, ly - 3, 6, 6, 0, 0, Math.PI*2);
        ctx.fill();
      }
    }
    
    ctx.restore();
  }
  
  // Field
  drawFlower(140, 310, 0.75, '#8b5cf6', null, 'lavender');
  drawFlower(680, 290, 0.8, '#ec4899', null, 'tulip');
  drawFlower(560, 330, 0.9, '#f87171', '#1e293b', 'poppy');
  
  drawFlower(300, 370, 1.25, '#eab308', '#451a03', 'sunflower');
  drawFlower(480, 400, 1.35, '#dc2626', '#0f172a', 'poppy');
  drawFlower(180, 380, 1.2, '#f43f5e', null, 'tulip');
  
  return canvas.toDataURL();
}

