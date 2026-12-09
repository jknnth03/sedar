import {
  useCreateCatTwoTemplateMutation,
  useGetCatTwoTemplateByIdQuery,
  useUpdateCatTwoTemplateMutation,
} from "../../../features/api/assessment-template/catTwoTemplateApi";
import AssessmentTemplateDialog from "../shared/AssessmentTemplateDialog";
import { DEFAULT_RATING_SCALE } from "../shared/assessmentTemplateUtils";

const CONFIG = {
  title: "CAT II",
  type: "CAT2",
  phase: "FINAL",
  target: "positions",
  countBy: "rated",
  childLabel: "Sub-item",
  ratingScale: DEFAULT_RATING_SCALE,
  titleSetsWeight: true,
};

const CatTwoTemplateModal = ({
  open = false,
  handleClose,
  selectedTemplate = null,
  refetch,
}) => {
  const templateId = selectedTemplate?.id;
  const templateQuery = useGetCatTwoTemplateByIdQuery(templateId, {
    skip: !templateId,
  });
  const [createTemplate] = useCreateCatTwoTemplateMutation();
  const [updateTemplate] = useUpdateCatTwoTemplateMutation();

  const handleSave = async (body) => {
    if (templateId) await updateTemplate({ id: templateId, ...body }).unwrap();
    else await createTemplate(body).unwrap();
    refetch();
  };

  return (
    <AssessmentTemplateDialog
      open={open}
      config={CONFIG}
      selectedTemplate={selectedTemplate}
      templateQuery={templateQuery}
      onSave={handleSave}
      onClose={handleClose}
    />
  );
};

export default CatTwoTemplateModal;
