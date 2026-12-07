import * as yup from "yup";
import {
  getRequiredDocuments,
  isAdditionalManpower,
  isReplacementDueToEmployeeMovement,
} from "../../components/modal/form/ManpowerForm/formSubmissionUtils";

// Job level, expected salary and the position (except Additional Manpower) are filled in by the backend.
export const createFormSubmissionSchema = (mode = "create") => {
  if (mode !== "create" && mode !== "edit") return yup.object();
  const isCreate = mode === "create";

  const requiredWhen = (isRequired, message) =>
    yup
      .mixed()
      .nullable()
      .test("required-for-type", message, function (value) {
        const isBlank =
          !value || (typeof value === "string" && value.trim() === "");
        return !isBlank || !isRequired(this.parent);
      });

  const isAdditional = (form) => isAdditionalManpower(form.requisition_type_id);
  const isMovement = (form) =>
    isReplacementDueToEmployeeMovement(form.requisition_type_id);

  return yup.object().shape({
    requisition_type_id: requiredWhen(
      () => isCreate,
      "Requisition type is required.",
    ),
    position_id: requiredWhen(
      (form) => isCreate && isAdditional(form),
      "Position is required.",
    ),
    employee_to_be_replaced_id: requiredWhen(
      (form) =>
        isCreate &&
        Boolean(form.requisition_type_id) &&
        !isAdditional(form) &&
        !isMovement(form),
      "Employee to be replaced is required.",
    ),
    movement_source: requiredWhen(
      (form) => isCreate && isMovement(form),
      "Employee is required.",
    ),
    // An old MRF keeps its typed reason.
    movement_type_id: requiredWhen(
      (form) => isMovement(form) && !form.old_reason_for_change,
      "Reason for change is required.",
    ),
    employment_type: requiredWhen(
      (form) => Boolean(form.requisition_type_id),
      "Employment type is required.",
    ),
    attachments: yup
      .mixed()
      .test("required-for-type", "Attach at least one file.", function (value) {
        const documents = getRequiredDocuments(
          this.parent.requisition_type_id?.name,
        );
        return documents.length === 0 || value?.length > 0;
      }),
    justification: requiredWhen(isAdditional, "Justification is required."),
  });
};

export const formSubmissionDefaultValues = {
  requisition_type_id: null,
  position_id: null,
  employee_to_be_replaced_id: null,
  movement_source: null,
  movement_type_id: "",
  old_reason_for_change: "",
  employment_type: "",
  justification: "",
  remarks: "",
  attachments: [],
};
