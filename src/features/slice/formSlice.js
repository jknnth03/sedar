import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  approvalForm: null,
};

const formSlice = createSlice({
  name: "form",
  initialState,
  reducers: {
    setApprovalForm: (state, action) => {
      state.approvalForm = action.payload;
    },
    resetApprovalForm: () => {
      return initialState;
    },
  },
});

export const { setApprovalForm, resetApprovalForm } = formSlice.actions;

export default formSlice.reducer;
