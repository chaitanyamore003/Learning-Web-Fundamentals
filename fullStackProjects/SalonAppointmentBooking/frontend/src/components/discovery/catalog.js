// Editorial treatment categories, NOT live salons, prices or availability.
export const categories = [
  { id: 'hair', title: 'Hair & styling', short: 'Hair', description: 'Find inspiration for a fresh cut, colour or style.', treatments: ['Haircuts', 'Hair colouring', 'Blow-dry & styling'], art: 'hair.svg' },
  { id: 'spa', title: 'Spa & wellness', short: 'Spa', description: 'Make space for a moment of relaxation.', treatments: ['Massage', 'Body treatments', 'Relaxation'], art: 'spa.svg' },
  { id: 'nails', title: 'Nails & care', short: 'Nails', description: 'A little polish, a little time for yourself.', treatments: ['Manicure', 'Pedicure', 'Nail art'], art: 'nails.svg' },
];

export function filterCategories(category = 'all', query = '') {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return categories.filter((item) => {
    const text = [item.title, item.short, item.description, ...item.treatments].join(' ').toLowerCase();
    return (category === 'all' || item.id === category) && terms.every((term) => text.includes(term));
  });
}
