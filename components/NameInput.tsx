import { Textarea } from './ui/textarea';

const NameInput = ({ value, onChange }: { value: string; onChange: (text: string) => void }) => {
  return (
    <Textarea
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Enter names (one per line)&#10;Example:&#10;John&#10;Jane&#10;Bob"
      rows={5}
      className="overflow-auto resize-none"
      style={{ maxHeight: '250px' }}
    />
  );
};

export default NameInput;
