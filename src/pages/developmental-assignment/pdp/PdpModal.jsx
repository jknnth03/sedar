import { useGetPdpTaskQuery } from "../../../features/api/da-task/pdpApi";
import PdpDialog from "./PdpDialog";

const PdpModal = (props) => {
  const query = useGetPdpTaskQuery(props.entry?.id, {
    skip: !props.open || !props.entry?.id,
    refetchOnMountOrArgChange: true,
  });

  return <PdpDialog {...props} query={query} />;
};

export default PdpModal;
