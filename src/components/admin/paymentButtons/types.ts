export type Props = {
  onSave: () => Promise<boolean>;
  onPrint: () => void;
  onAddClient: () => void;
  disabledSave: boolean;
  disabledPrint: boolean;
  saving: boolean;
};
