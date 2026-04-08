// --- Sticky Header ---
const header = document.getElementById('header');
let lastScrollTop = 0;

window.addEventListener('scroll', () => {
  const currentScroll = window.scrollY;
  // Make header sticky after scrolling past initial hero area (e.g. 200px)
  if (currentScroll > 200) {
    header.classList.add('sticky');
  } else {
    header.classList.remove('sticky');
  }
  lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
});

// --- Image Carousel ---
function changeImage(element, src) {
  const mainImage = document.getElementById('mainImage');
  mainImage.src = src;
  
  // Update active class on thumbnails
  document.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
  element.classList.add('active');

  // Reset zoom result background to force re-calculation when hovered
  const result = document.getElementById('zoomResult');
  result.style.backgroundImage = `url('${src}')`;
}

function navigateCarousel(direction) {
  const thumbs = Array.from(document.querySelectorAll('.thumb'));
  const activeIndex = thumbs.findIndex(t => t.classList.contains('active'));
  if (activeIndex === -1) return;
  
  let newIndex = activeIndex + direction;
  if (newIndex < 0) newIndex = thumbs.length - 1;
  if (newIndex >= thumbs.length) newIndex = 0;
  
  thumbs[newIndex].click();
  
  const thumbContainer = document.querySelector('.thumbnails');
  thumbContainer.scrollLeft = thumbs[newIndex].offsetLeft - thumbContainer.offsetLeft - 20;
}

// --- Image Zoom Logic ---
function initZoom(imgID, resultID, lensID, wrapperID) {
  const img = document.getElementById(imgID);
  const result = document.getElementById(resultID);
  const lens = document.getElementById(lensID);
  const wrapper = document.getElementById(wrapperID);

  /* Set background image of the result DIV */
  result.style.backgroundImage = `url('${img.src}')`;

  /* Execute a function when cursor moves over the image or lens: */
  lens.addEventListener("mousemove", moveLens);
  img.addEventListener("mousemove", moveLens);
  
  /* Touch screen variants */
  lens.addEventListener("touchmove", moveLens);
  img.addEventListener("touchmove", moveLens);

  wrapper.addEventListener("mouseenter", showLens);
  wrapper.addEventListener("mouseleave", hideLens);

  function showLens() {
    lens.style.display = "block";
    result.style.display = "block";
  }

  function hideLens() {
    lens.style.display = "none";
    result.style.display = "none";
  }

  function moveLens(e) {
    let pos, x, y, cx, cy;
    /* Prevent any other actions that may occur when moving over the image */
    e.preventDefault();

    /* Ensure result background src is updated if image changed */
    const currentImgUrl = `url("${img.src}")`;
    const altCurrentImgUrl = `url('${img.src}')`; // browsers vary in returning quotes
    if(result.style.backgroundImage !== currentImgUrl && result.style.backgroundImage !== altCurrentImgUrl && result.style.backgroundImage !== `url(${img.src})`) {
        result.style.backgroundImage = `url('${img.src}')`;
    }

    /* Calculate the ratio between result DIV and lens */
    cx = result.offsetWidth / lens.offsetWidth;
    cy = result.offsetHeight / lens.offsetHeight;

    /* Set background properties for the result DIV */
    result.style.backgroundSize = `${img.width * cx}px ${img.height * cy}px`;

    /* Get the cursor's x and y positions: */
    pos = getCursorPos(e);
    
    /* Calculate the position of the lens: */
    x = pos.x - (lens.offsetWidth / 2);
    y = pos.y - (lens.offsetHeight / 2);
    
    /* Prevent the lens from being positioned outside the image: */
    if (x > img.width - lens.offsetWidth) { x = img.width - lens.offsetWidth; }
    if (x < 0) { x = 0; }
    if (y > img.height - lens.offsetHeight) { y = img.height - lens.offsetHeight; }
    if (y < 0) { y = 0; }
    
    /* Set the position of the lens: */
    lens.style.left = x + "px";
    lens.style.top = y + "px";
    
    /* Display what the lens "sees": */
    result.style.backgroundPosition = `-${x * cx}px -${y * cy}px`;
  }

  function getCursorPos(e) {
    let a, x = 0, y = 0;
    e = e || window.event;
    
    /* Get the x and y positions of the image: */
    a = img.getBoundingClientRect();
    
    /* Calculate the cursor coordinates, relative to the image: */
    let clientX = e.pageX;
    let clientY = e.pageY;

    // Handle touch events
    if(e.changedTouches) {
       clientX = e.changedTouches[0].pageX;
       clientY = e.changedTouches[0].pageY;
    }

    x = clientX - a.left;
    y = clientY - a.top;
    
    /* Consider any page scrolling: */
    x = x - window.pageXOffset;
    y = y - window.pageYOffset;
    return { x: x, y: y };
  }
}

// --- Accordion ---
function toggleAccordion(element) {
  // optionally close others
  const allAccordions = document.querySelectorAll('.accordion-item');
  allAccordions.forEach(item => {
    if (item !== element) {
      item.classList.remove('active');
    }
  });
  element.classList.toggle('active');
}

// --- Modals ---
function openModal(id) {
  document.getElementById(id).classList.add('active');
  document.body.style.overflow = 'hidden'; // block scrolling
}

function closeModal(id) {
  document.getElementById(id).classList.remove('active');
  document.body.style.overflow = 'auto'; // allow scrolling
}

// Close modal on escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal.active').forEach(modal => {
      closeModal(modal.id);
    });
  }
});

// --- Scroll Sections ---
function scrollSection(id, direction) {
  const container = document.getElementById(id);
  // Scroll width equal to approximately one card + gap
  const scrollAmount = 350 * direction;
  container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
}

function scrollToSpecs() {
  const target = document.getElementById('specs');
  if (target) {
    // offset for sticky header
    const headerHeight = header.offsetHeight || 80;
    const offsetPosition = target.offsetTop - headerHeight;

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
  }
}

// Process Tabs logic
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    // In a full implementation, this could also swap the process content & images
  });
});

// Initialize on DOM Ready
document.addEventListener("DOMContentLoaded", () => {
  initZoom("mainImage", "zoomResult", "zoomLens", "mainImageWrapper");
});
