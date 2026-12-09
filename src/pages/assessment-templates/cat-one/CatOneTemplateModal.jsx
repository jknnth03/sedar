import {
  useCreateCatOneTemplateMutation,
  useGetCatOneTemplateByIdQuery,
  useUpdateCatOneTemplateMutation,
} from "../../../features/api/assessment-template/catoneTemplateApi";
import AssessmentTemplateDialog from "../shared/AssessmentTemplateDialog";
import { DEFAULT_RATING_SCALE } from "../shared/assessmentTemplateUtils";

const CONFIG = {
  title: "CAT I",
  type: "CAT1",
  phase: "KICKOFF",
  target: "positions",
  countBy: "rated",
  childLabel: "Sub-item",
  ratingScale: DEFAULT_RATING_SCALE,
};

const CatOneTemplateModal = ({
  open = false,
  handleClose,
  selectedTemplate = null,
  refetch,
}) => {
  const templateId = selectedTemplate?.id;
  const templateQuery = useGetCatOneTemplateByIdQuery(templateId, {
    skip: !templateId,
  });
  const [createTemplate] = useCreateCatOneTemplateMutation();
  const [updateTemplate] = useUpdateCatOneTemplateMutation();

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

export default CatOneTemplateModal;
