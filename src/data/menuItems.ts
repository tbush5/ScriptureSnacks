import type { MenuCardProps } from '../components/MenuCard';

type MenuItem =
  | (Omit<MenuCardProps, 'color'> & { orderOnly?: false })
  | (Pick<MenuCardProps, 'name' | 'price'> & { orderOnly: true });

// Add or edit menu items here. Set price to a label such as "$5 each" or "$24 per dozen"; leave it empty to hide it.
// Set orderOnly to true for items that appear only on the order form.
// Card colors are assigned by the scrolling list, independently of each item.
export const menuItems: MenuItem[] = [
  {
    name: 'Cinnamon Rolls',
    image: '/img/cinnamon-rolls.webp',
    description: 'Who doesn\'t love a cinnamon roll? These are my sweet as honey cinnamon rolls, and they\'ll keep you rolling back.',
    price: '8 for $30',
  },
  {
    name: 'Cosmic Collagen Bites',
    image: '/img/cosmic-collagen-bites.webp',
    description: 'These are collagen protein balls with an added childhood twist. They are super fudgey like a cosmic brownie, but they have about 9 grams of protein in each, collagen, and clean ingredients!',
    price: '4 for $10',
  },
  {
    name: 'Chocolate Chip Cookies',
    image: '/img/chocolate-chip-cookies.webp',
    description: 'A classic chocolate chip cookie made from a browned butter base, semi-sweet chocolate chunks, and a salty finish.',
    price: '8 for $18',
  },
  {
    name: 'Snickerdoodle Cookies',
    image: '/img/snickerdoodlecookies.webp',
    description: 'Soft Snickerdoodle cookie with a sweet crunchy outside rolled in cinnamon sugar.',
    price: '8 for $18',
  },
  {
    name: 'Apple Pie',
    image: '/img/apple-pie-menu-gallery.webp',
    description: 'A comforting apple pie made to share something sweet with loved ones. It is loaded with apples, cinnamon, sugar, and just a touch of lemon all inside a flaky crust.',
    price: '$32 for a 9-inch pie',
  },
  {
    name: 'Pumpkin Bread',
    image: '/img/pumpkin-bread.webp',
    description: 'This bread is packed with pumpkin and has a moist interior. I like to finish it off with pepitas for a little added texture and flavor.',
    price: '1 loaf for $12',
  },
  {
    name: 'Pumpkin Muffins',
    image: '/img/pumpkin-muffin-menu.webp',
    description: 'Similar to the pumpkin bread, these muffins are perfect for a morning breakfast. They have both pepitas and a streusel topping.',
    price: '1 dozen for $18',
  },
  {
    name: 'Chickpeas',
    image: '/img/chick-peas.webp',
    description: 'These chickpeas are roasted and seasoned in olive oil. There are two flavors. One is a spiced paprika blend and the other is salted.',
    price: '4 oz Jar for $5',
  },
  {
    name: 'Granola Mix',
    image: '/img/granola-banana-chips.webp',
    description: 'This gronala mix has assorted nuts, banana chips, chocolate chips, and toasted coconut. It comes in a a small bag for a quick snack.',
    price: 'A bag for $3',
  },
  {
    name: 'Soft Pretzels',
    image: '/img/pretzel.webp',
    description: 'Classic twisted soft pretzels covered in brown butter and sprinkled with sea salt. Perfect for a snack or a party.',
    price: '6 for $24',
  },
  {
    name: 'Blueberry Muffins',
    price: '1 dozen for $18',
    orderOnly: true,
  },
];

