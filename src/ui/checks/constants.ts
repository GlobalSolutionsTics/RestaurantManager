import { StatusEnum } from "@/enums/states.enum";
import {
  RamenDining,
  RoomServiceOutlined,
  SendOutlined,
} from "@mui/icons-material";

export const trackingSteps = [
  { label: "Enviada", Icon: SendOutlined },
  { label: "En preparación", Icon: RamenDining },
  { label: "Lista", Icon: RoomServiceOutlined },
];

export const trackingStatus = {
  [StatusEnum.CREATED]: { message: "Tu orden está registrada.", step: -1 },
  [StatusEnum.SEND]: { message: "Tu orden se ha enviado a cocina.", step: 0 },
  [StatusEnum.EDITED]: { message: "Tu orden se ha actualizado.", step: 0 },
  [StatusEnum.IN_PROGRESS]: {
    message: "Estamos preparando tu orden.",
    step: 1,
  },
  [StatusEnum.ORDER_READY]: {
    message: "Tu orden está lista. ¡Que la disfrutes!",
    step: 2,
  },
  [StatusEnum.CLOSED]: { message: "Tu orden se ha cerrado.", step: 2 },
  [StatusEnum.CANCELED]: { message: "Tu orden se ha cancelado.", step: -1 },
};
