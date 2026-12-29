import type { dressCategories, dressStyles } from "@/data/options";
import { SizeType } from "@/lib/validation/dress";

export type DressCategory = (typeof dressCategories)[number]["value"];

export type DressStyle = (typeof dressStyles)[number]["value"];

export type SizeChartRow = {
  size: string;
  bust: string;
  waist: string;
  hips: string;
};

export type DressAvailability = "available" | "order" | "waiting";

export type Dress = {
  _id: string;

  createdAt: string;
  updatedAt: string;

  name: string;

  slug: string;

  article: string;

  price: number;

  description?: string;

  images: string[];

  category: DressCategory[];

  style: DressStyle[];

  colors: string[];

  fabric: string[];

  sizeType: SizeType;

  sizes: string[];

  isPopular: boolean;

  availability: DressAvailability;
};

export type DressFromDB = Omit<Dress, "_id"> & {
  _id: string;
};
