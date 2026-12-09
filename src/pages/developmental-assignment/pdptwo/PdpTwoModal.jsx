import { useGetPdpTwoTaskQuery } from "../../../features/api/da-task/pdpTwoApi";
import PdpDialog from "../pdp/PdpDialog";

const PdpTwoModal = (props) => {
  const query = useGetPdpTwoTaskQuery(props.entry?.id, {
    skip: !props.open || !props.entry?.id,
    refetchOnMountOrArgChange: true,
  });

  return <PdpDialog {...props} query={query} />;
};

export default PdpTwoModal;
