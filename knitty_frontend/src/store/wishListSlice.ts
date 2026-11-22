import {
	createAsyncThunk,
	createSlice,
	type PayloadAction,
} from "@reduxjs/toolkit";
import api from "../api/axiosInstance";

export const fetchWishlistCount = createAsyncThunk<
	number,
	void,
	{ rejectValue: string }
>("wishlist/fetchCount", async (_, { rejectWithValue }) => {
	try {
		const res = await api.get<{ count: number }>("/products/wishlist/count/");
		return res.data.count;
	} catch (_err: unknown) {
		
		return rejectWithValue("Failed to fetch wishlist count");
	}
});

type WishlistState = {
	count: number;
	loading: boolean;
	error: string | null;
};

const initialState: WishlistState = {
	count: 0,
	loading: false,
	error: null,
};

const wishlistSlice = createSlice({
	name: "wishlist",
	initialState,
	reducers: {
		inc: (state) => {
			
			state.count += 1;
		},
		dec: (state) => {
			
			state.count = Math.max(0, state.count - 1);
		},
		setCount: (state, action: PayloadAction<number>) => {
			
			state.count = Math.max(0, action.payload);
		},
		clearError: (state) => {
			state.error = null;
		},
	},
	extraReducers: (builder) => {
		builder
			.addCase(fetchWishlistCount.pending, (state) => {
				state.loading = true;
				state.error = null;
			})
			.addCase(fetchWishlistCount.fulfilled, (state, action) => {
				state.loading = false;
				state.count = Math.max(0, action.payload);
			})
			.addCase(fetchWishlistCount.rejected, (state, action) => {
				state.loading = false;

				
				
				state.error = (
					action.payload ??
					action.error.message ??
					"Request failed"
				).toString();

				
				
			});
	},
});

export const { setCount, inc, dec, clearError } = wishlistSlice.actions;
export default wishlistSlice.reducer;
