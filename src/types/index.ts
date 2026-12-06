// Shapes returned by the Route E-commerce API (https://ecommerce.routemisr.com)

export interface Metadata {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number;
  prevPage?: number;
}

export interface ListResponse<T> {
  results: number;
  metadata: Metadata;
  data: T[];
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export type Brand = Category;

export interface Subcategory {
  _id: string;
  name: string;
  slug: string;
  category: string;
}

export interface Product {
  _id: string;
  id?: string;
  title: string;
  slug: string;
  description: string;
  quantity: number;
  sold?: number;
  price: number;
  priceAfterDiscount?: number;
  imageCover: string;
  images: string[];
  category: Category;
  brand?: Brand;
  subcategory?: Subcategory[];
  ratingsAverage: number;
  ratingsQuantity: number;
}

export interface Review {
  _id: string;
  review: string;
  rating: number;
  product: string;
  user: { _id: string; name: string };
  createdAt: string;
}

export interface CartItem {
  _id: string;
  count: number;
  price: number;
  product: Product;
}

export interface Cart {
  cartId: string | null;
  numOfCartItems: number;
  totalCartPrice: number;
  products: CartItem[];
}

export interface Address {
  _id: string;
  name: string;
  details: string;
  phone: string;
  city: string;
}

export interface ShippingAddress {
  details: string;
  phone: string;
  city: string;
}

export interface OrderItem {
  _id: string;
  count: number;
  price: number;
  product: Product;
}

export interface Order {
  _id: string;
  id: number;
  createdAt: string;
  paymentMethodType: "cash" | "card";
  isPaid: boolean;
  isDelivered: boolean;
  totalOrderPrice: number;
  shippingPrice: number;
  taxPrice: number;
  shippingAddress?: ShippingAddress;
  cartItems: OrderItem[];
}

/** Every Server Action returns this shape so the client can show a toast either way. */
export type ActionResult<T = null> =
  | { ok: true; data: T; message?: string }
  | { ok: false; message: string; unauthorized?: boolean };
