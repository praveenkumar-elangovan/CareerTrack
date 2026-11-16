
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const API_URL = import.meta.env.VITE_API_URL;

// Common API request function
const apiRequest = async (url, options = {}, token) => {
  const response = await fetch(`${API_URL}/applications${url}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// Convert MongoDB _id into frontend id
const formatApplication = (app) => ({
  ...app,
  id: app._id || app.id
});

// GET all applications
export const fetchApplications = createAsyncThunk(
  "applications/fetchApplications",
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      if (!token) {
        return rejectWithValue("Please login again");
      }

      const data = await apiRequest("", { method: "GET" }, token);

      const applications = Array.isArray(data)
        ? data
        : data.applications || [];

      return applications.map(formatApplication);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ADD application
export const addApplication = createAsyncThunk(
  "applications/addApplication",
  async (applicationData, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      if (!token) {
        return rejectWithValue("Please login again");
      }

      const data = await apiRequest(
        "",
        {
          method: "POST",
          body: JSON.stringify(applicationData)
        },
        token
      );

      return formatApplication(data.application || data);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// UPDATE application
export const updateApplication = createAsyncThunk(
  "applications/updateApplication",
  async (applicationData, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      if (!token) {
        return rejectWithValue("Please login again");
      }

      const { id, _id, ...updatedFields } = applicationData;

      const data = await apiRequest(
        `/${id || _id}`,
        {
          method: "PUT",
          body: JSON.stringify(updatedFields)
        },
        token
      );

      return formatApplication(data.application || data);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// DELETE application
export const deleteApplication = createAsyncThunk(
  "applications/deleteApplication",
  async (id, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      if (!token) {
        return rejectWithValue("Please login again");
      }

      await apiRequest(
        `/${id}`,
        { method: "DELETE" },
        token
      );

      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const applicationSlice = createSlice({
  name: "applications",

  initialState: {
    applications: [],
    loading: false,
    error: null
  },

  reducers: {
    // Clear Redux state only. MongoDB records remain safe.
    clearApplications: (state) => {
      state.applications = [];
      state.error = null;
      state.loading = false;
    }
  },

  extraReducers: (builder) => {
    builder
      // FETCH
      .addCase(fetchApplications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchApplications.fulfilled, (state, action) => {
        state.loading = false;
        state.applications = action.payload;
      })
      .addCase(fetchApplications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ADD
      .addCase(addApplication.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addApplication.fulfilled, (state, action) => {
        state.loading = false;
        state.applications.unshift(action.payload);
      })
      .addCase(addApplication.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // UPDATE
      .addCase(updateApplication.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateApplication.fulfilled, (state, action) => {
        state.loading = false;

        const index = state.applications.findIndex(
          (app) => app.id === action.payload.id
        );

        if (index !== -1) {
          state.applications[index] = action.payload;
        }
      })
      .addCase(updateApplication.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // DELETE
      .addCase(deleteApplication.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteApplication.fulfilled, (state, action) => {
        state.loading = false;

        state.applications = state.applications.filter(
          (app) => app.id !== action.payload
        );
      })
      .addCase(deleteApplication.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { clearApplications } = applicationSlice.actions;

export default applicationSlice.reducer;
