// Simple slider functionality
const testimonials = document.querySelectorAll('.testimonial-card');
let index = 0;

function show(indexToShow) {
  testimonials.forEach((t, i) => {
    t.style.display = i === indexToShow ? 'block' : 'none';
  });
}

show(index);

document.querySelector('.arrow:nth-child(1)').onclick = () => {
  index = (index - 1 + testimonials.length) % testimonials.length;
  show(index);
};

document.querySelector('.arrow:nth-child(2)').onclick = () => {
  index = (index + 1) % testimonials.length;
  show(index);
};

// Rotation animation for lines
const lines = document.querySelector('.orbit-lines');
if (lines) {
  lines.style.animation = 'rotate 20s linear infinite';
}