import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const BASE_URL = import.meta.env.VITE_BASE_URL || 'https://api.divyamfin.com';
// const BASE_URL = import.meta.env.VITE_BASE_URL || 'https://api.divyamfin.com';

export const fetchCourses = createAsyncThunk(
  'courses/fetchCourses',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${BASE_URL}/courses/?page=1&limit=1000`);
      if (!response.ok) {
        throw new Error('Failed to fetch courses');
      }
      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchCourseDetail = createAsyncThunk(
  'courses/fetchCourseDetail',
  async (courseId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('divyam_token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

      const target = courseId || 'corporate-loan-and-credit-analysis-mastery-course';
      
      // Try direct ID lookup first
      let response = await fetch(`${BASE_URL}/courses/${target}`, { headers });
      
      // If 404/error, try slug lookup
      if (!response.ok) {
        response = await fetch(`${BASE_URL}/courses/slug/${target}`, { headers });
      }

      // If still not ok and target wasn't default slug, try default slug
      if (!response.ok && target !== 'corporate-loan-and-credit-analysis-mastery-course') {
        response = await fetch(`${BASE_URL}/courses/slug/corporate-loan-and-credit-analysis-mastery-course`, { headers });
      }

      if (!response.ok) {
        throw new Error('Failed to fetch course details');
      }
      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const parsePrice = (val) => {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'object' && val.$numberDecimal !== undefined) {
    const num = parseFloat(val.$numberDecimal);
    return isNaN(num) ? null : num;
  }
  const num = parseFloat(val);
  return isNaN(num) ? null : num;
};

const normalizeCoursePrices = (course) => {
  let price = parsePrice(course.price);
  let salePrice = parsePrice(course.salePrice);
  let discountPrice = parsePrice(course.discountPrice);

  // Fallback to plans if price is missing or <= 0
  if ((!price || price <= 0) && Array.isArray(course.plans) && course.plans.length > 0) {
    const validPlanPrices = course.plans
      .map(p => parsePrice(p.price))
      .filter(p => p !== null && p > 0);
    if (validPlanPrices.length > 0) {
      price = Math.min(...validPlanPrices);
    }
  }

  // If salePrice <= 0 or >= price, treat as null (no active discount)
  if (salePrice !== null && (salePrice <= 0 || (price && salePrice >= price))) {
    salePrice = null;
  }

  if (discountPrice !== null && (discountPrice <= 0 || (price && discountPrice >= price))) {
    discountPrice = null;
  }

  return { price: price || 0, salePrice, discountPrice };
};

const courseSlice = createSlice({
  name: 'courses',
  initialState: {
    courses: [],
    currentCourse: null,
    loading: false,
    detailLoading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCourses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.loading = false;
        // The API returns { data: { data: [courses], total: ... } }
        const rawCourses = action.payload?.data?.data || action.payload?.data || action.payload?.results || action.payload || [];
        state.courses = rawCourses.map(course => {
          const { price, salePrice, discountPrice } = normalizeCoursePrices(course);
          
          let description = course.description || '';
          if (typeof description === 'string') {
            description = description.replace(/<[^>]*>?/gm, '');
          }
          let shortDescription = course.shortDescription || '';
          if (typeof shortDescription === 'string') {
            shortDescription = shortDescription.replace(/<[^>]*>?/gm, '');
          }

          return {
            ...course,
            salePrice,
            price,
            discountPrice,
            description,
            shortDescription
          };
        });
      })
      .addCase(fetchCourses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchCourseDetail.pending, (state) => {
        state.detailLoading = true;
        state.error = null;
        state.currentCourse = null;
      })
      .addCase(fetchCourseDetail.fulfilled, (state, action) => {
        state.detailLoading = false;
        
        const course = action.payload?.data?.course || action.payload?.data || action.payload;
        
        if (course) {
          const { price, salePrice, discountPrice } = normalizeCoursePrices(course);
          
          // Strip HTML from descriptions if they are strings
          let description = course.description;
          if (typeof description === 'string') {
            description = description.replace(/<[^>]*>?/gm, '');
          }
          
          let shortDescription = course.shortDescription;
          if (typeof shortDescription === 'string') {
            shortDescription = shortDescription.replace(/<[^>]*>?/gm, '');
          }

          // Handle comparison section content if it's in EditorJS format
          const processEditorJS = (content) => {
            if (!content || !content.blocks) return '';
            return content.blocks
              .map(block => block.data?.text || '')
              .join(' ')
              .replace(/&nbsp;/g, ' ')
              .replace(/<[^>]*>?/gm, '');
          };

          state.currentCourse = {
            ...course,
            salePrice,
            price,
            discountPrice,
            description,
            shortDescription,
            comparisonText: processEditorJS(course.comparisonSection?.content),
            benefitsText: processEditorJS(course.benefitsSection?.content)
          };
        } else {
          state.currentCourse = null;
        }
      })
      .addCase(fetchCourseDetail.rejected, (state, action) => {
        state.detailLoading = false;
        state.error = action.payload;
      });
  },
});

export default courseSlice.reducer;
