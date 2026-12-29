import "server-only";

import { connectDB } from "@/lib/mongodb";
import DressModel from "@/models/DressModel";
import {
  dressCategories,
  dressColors,
  dressFabrics,
  dressStyles,
} from "@/data/options";
import { findOptionValues } from "@/lib/utils/dress";
import { escapeRegex } from "@/lib/utils/regex";

import type { Dress, DressCategory } from "@/types/dress";

export type GetDressesParams = {
  page?: number;
  limit?: number;
  category?: DressCategory;
  query?: string;
  isPopular?: boolean;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  sort?: string;
};

export type GetDressesResponse = {
  dresses: Dress[];
  totalItems: number;
  totalPages: number;
  page: number;
  limit: number;
};

function normalizeDress(dress: {
  _id: unknown;
  createdAt?: Date;
  updatedAt?: Date;
  name: string;
  slug: string;
  article: string;
  price: number;
  description: string;
  images: string[];
  category: DressCategory[];
  style: Dress["style"];
  colors?: string[];
  fabric: string[];
  sizeType: Dress["sizeType"];
  sizes: string[];
  isPopular: boolean;
  availability: Dress["availability"];
}): Dress {
  return {
    _id: String(dress._id),
    createdAt: dress.createdAt
      ? dress.createdAt.toISOString()
      : new Date().toISOString(),

    updatedAt: dress.updatedAt
      ? dress.updatedAt.toISOString()
      : new Date().toISOString(),
    name: dress.name,
    slug: dress.slug,
    article: dress.article,
    price: dress.price,
    description: dress.description,
    images: dress.images,
    category: dress.category,
    style: dress.style,
    colors: dress.colors ?? [],
    fabric: dress.fabric,
    sizeType: dress.sizeType,
    sizes: dress.sizes,
    isPopular: dress.isPopular,
    availability: dress.availability,
  };
}

const MAX_PAGE = 10_000;
const MAX_LIMIT = 50;
const MAX_QUERY_LENGTH = 100;
const SEARCH_FIELDS = ["name", "article", "style", "fabric"];
const SEARCH_OPTIONS = {
  category: dressCategories,
  style: dressStyles,
  fabric: dressFabrics,
  colors: dressColors,
};

function toPositiveInt(
  value: number | undefined,
  fallback: number,
  max: number,
): number {
  if (value === undefined || !Number.isFinite(value) || value < 1) {
    return fallback;
  }

  return Math.min(Math.floor(value), max);
}

function toPrice(value: number | undefined): number | undefined {
  if (value === undefined || !Number.isFinite(value) || value < 0) {
    return undefined;
  }

  return value;
}

export async function getDresses(
  params?: GetDressesParams,
): Promise<GetDressesResponse> {
  await connectDB();

  const page = toPositiveInt(params?.page, 1, MAX_PAGE);
  const limit = toPositiveInt(params?.limit, 8, MAX_LIMIT);
  const minPrice = toPrice(params?.minPrice);
  const maxPrice = toPrice(params?.maxPrice);
  const query = params?.query?.trim().slice(0, MAX_QUERY_LENGTH);

  const filter: Record<string, unknown> = {};

  if (params?.category) {
    filter.category = params.category;
  }

  if (params?.isPopular !== undefined) {
    filter.isPopular = params.isPopular;
  }

  if (params?.size) {
    filter.sizes = params.size;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};

    if (minPrice !== undefined) {
      priceFilter.$gte = minPrice;
    }

    if (maxPrice !== undefined) {
      priceFilter.$lte = maxPrice;
    }

    filter.price = priceFilter;
  }

  if (query) {
    const pattern = escapeRegex(query);

    filter.$or = [
      ...SEARCH_FIELDS.map((field) => ({
        [field]: {
          $regex: pattern,
          $options: "i",
        },
      })),

      ...Object.entries(SEARCH_OPTIONS).map(([field, options]) => ({
        [field]: { $in: findOptionValues(options, query) },
      })),
    ];
  }

  const totalItems = await DressModel.countDocuments(filter);

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    popular: { isPopular: -1, createdAt: -1 },
    newest: { createdAt: -1 },
  };

  const sortOption = sortMap[params?.sort ?? "newest"] ?? sortMap.newest;

  const dresses = await DressModel.find(filter)
    .sort(sortOption)
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  return {
    dresses: dresses.map(normalizeDress),

    totalItems,

    totalPages: Math.ceil(totalItems / limit),

    page,

    limit,
  };
}

export async function getDressBySlug(slug: string) {
  await connectDB();

  const dress = await DressModel.findOne({
    slug,
  }).lean();

  if (!dress) {
    return null;
  }

  return normalizeDress(dress);
}

export async function getSimilarDresses(slug: string, limit = 4) {
  await connectDB();

  const currentDress = await DressModel.findOne({
    slug,
  }).lean();

  if (!currentDress) {
    return [];
  }

  const dresses = await DressModel.find({
    slug: {
      $ne: slug,
    },

    style: {
      $in: currentDress.style,
    },
  })
    .limit(limit)
    .lean();

  return dresses.map(normalizeDress);
}
