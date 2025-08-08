type Props = {
  label: string;
  count: number;
};

export default function LabelWithCount({ label, count }: Props) {
  return (
    <div className='flex items-center mb-4'>
      <p className="text-gray-500 mb-2">{label} <span className='font-bold bg-primary rounded-full px-1 text-white'>{count}</span></p>
    </div>
  );
}
