import React from 'react';
import { Input } from '@/components/ui/input';

const DatePicker: React.FC<React.ComponentProps<'input'>> = (props) => {
  return <Input type="date" {...props} />;
};

export default DatePicker;
