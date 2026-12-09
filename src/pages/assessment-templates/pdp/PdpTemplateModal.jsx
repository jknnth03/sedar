import {
  useCreatePdpTemplateMutation,
  useGetPdpTemplateByIdQuery,
  useUpdatePdpTemplateMutation,
} from "../../../features/api/assessment-template/pdpTemplateApi";
import AssessmentTemplateDialog from "../shared/AssessmentTemplateDialog";

const CONFIG = {
  title: "PDP",
  type: "PDP",
  phase: "KICKOFF",
  target: "none",
  ratingScale: [],
  hasSections: false,
  note: "The PDP is filled in on each DA.",
};

const PdpTemplateModal = ({
  open = false,
  handleClose,
  selectedTemplate = null,
  refetch,
}) => {
  const templateId = selectedTemplate?.id;
  const templateQuery = useGetPdpTemplateByIdQuery(templateId, {
    skip: !templateId,
  });
  const [createTemplate] = useCreatePdpTemplateMutation();
  const [updateTemplate] = useUpdatePdpTemplateMutation();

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

export default PdpTemplateModal;
