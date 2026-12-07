import { useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";

export default function Reservation() {
    const { id } = useParams();
    return (<>
        <form></form>
    </>);
}