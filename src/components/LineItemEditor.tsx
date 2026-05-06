import { LineItem } from '../types';

interface Props {
  item: LineItem;
  index: number;
  onChange: (index: number, field: 'name' | 'amount', value: string) => void;
  onRemove: (index: number) => void;
}

export function LineItemEditor({ item, index, onChange, onRemove }: Props) {
  return (
    <div className="line-item-row" data-testid={`line-item-${index}`}>
      <input
        type="text"
        value={item.name}
        onChange={(e) => onChange(index, 'name', e.target.value)}
        placeholder="Item name"
        className="input line-item-name"
        data-testid={`line-item-${index}-name`}
      />
      <input
        type="number"
        value={item.amount || ''}
        onChange={(e) => onChange(index, 'amount', e.target.value)}
        placeholder="0.00"
        step="0.01"
        className="input line-item-amount"
        data-testid={`line-item-${index}-amount`}
      />
      <button
        onClick={() => onRemove(index)}
        className="btn btn-remove"
        title="Remove item"
        data-testid={`line-item-${index}-remove`}
      >
        ✕
      </button>
    </div>
  );
}
