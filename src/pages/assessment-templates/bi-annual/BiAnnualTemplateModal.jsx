import {
  useCreateBiAnnualTemplateMutation,
  useGetBiAnnualTemplateByIdQuery,
  useUpdateBiAnnualTemplateMutation,
} from "../../../features/api/assessment-template/biAnnualTemplateApi";
import AssessmentTemplateDialog from "../shared/AssessmentTemplateDialog";
import { DEFAULT_RATING_SCALE } from "../shared/assessmentTemplateUtils";

const CONFIG = {
  title: "Bi-Annual",
  type: "PERFORMANCE_EVALUATION",
  phase: "EVALUATION",
  target: "jobBand",
  countBy: "ratedChildren",
  childLabel: "Indicator",
  ratingScale: DEFAULT_RATING_SCALE,
  // By job band id (5 = Supervisor); the backend picks the template this way.
  jobBandNotes: { 5: "Used for all job bands except Rank & File." },
};

const BiAnnualTemplateModal = ({
  open = false,
  handleClose,
  selectedTemplate = null,
  refetch,
}) => {
  const templateId = selectedTemplate?.id;
  const templateQuery = useGetBiAnnualTemplateByIdQuery(templateId, {
    skip: !templateId,
  });
  const [createTemplate] = useCreateBiAnnualTemplateMutation();
  const [updateTemplate] = useUpdateBiAnnualTemplateMutation();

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

export default BiAnnualTemplateModal;
