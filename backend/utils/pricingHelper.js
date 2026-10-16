/**
 * Course Pricing Normalization Utility
 * Ensures consistent conversion of Decimal128, string, or plan-fallback prices
 * into clean JavaScript numbers across all endpoints.
 */

export const parsePriceNumber = (val) => {
  if (val === null || val === undefined) return 0;
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  if (typeof val === 'object' && val.$numberDecimal !== undefined) {
    const num = parseFloat(val.$numberDecimal);
    return isNaN(num) ? 0 : num;
  }
  const str = typeof val.toString === 'function' ? val.toString() : String(val);
  const parsed = parseFloat(str);
  return isNaN(parsed) ? 0 : parsed;
};

export const normalizeCoursePricing = (course) => {
  if (!course) return course;
  const plain = typeof course.toObject === 'function' ? course.toObject() : { ...course };

  let price = parsePriceNumber(plain.price);
  let salePrice = parsePriceNumber(plain.salePrice);
  let discountPrice = plain.discountPrice !== undefined && plain.discountPrice !== null 
    ? parsePriceNumber(plain.discountPrice) 
    : null;

  // Fallback to plans if course-level price is 0
  if (price <= 0 && Array.isArray(plain.plans) && plain.plans.length > 0) {
    const validPlanPrices = plain.plans
      .map(p => parsePriceNumber(p.price))
      .filter(p => p > 0);

    if (validPlanPrices.length > 0) {
      price = Math.min(...validPlanPrices);
    }
  }

  // Normalize plans pricing as well if plans exist
  if (Array.isArray(plain.plans)) {
    plain.plans = plain.plans.map(p => {
      const pPlain = typeof p.toObject === 'function' ? p.toObject() : { ...p };
      const pPrice = parsePriceNumber(pPlain.price);
      let pSalePrice = parsePriceNumber(pPlain.salePrice);
      if (pSalePrice <= 0 || (pPrice > 0 && pSalePrice >= pPrice)) {
        pSalePrice = null;
      }
      return {
        ...pPlain,
        price: pPrice,
        salePrice: pSalePrice
      };
    });
  }

  // If salePrice <= 0 or equal/greater than price, treat as null (no active discount)
  if (salePrice <= 0 || (price > 0 && salePrice >= price)) {
    salePrice = null;
  }

  if (discountPrice !== null && (discountPrice <= 0 || (price > 0 && discountPrice >= price))) {
    discountPrice = null;
  }

  plain.price = price;
  plain.salePrice = salePrice;
  plain.discountPrice = discountPrice;

  return plain;
};
