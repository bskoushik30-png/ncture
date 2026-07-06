import { Controller } from 'react-hook-form';
import { MenuItem, TextField } from '@mui/material';

export default function FormInput({
  control,
  name,
  label,
  type = 'text',
  autoComplete,
  disabled = false,
  select = false,
  options = [],
  helperText,
  fullWidth = true,
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          {...field}
          type={type}
          label={label}
          autoComplete={autoComplete}
          disabled={disabled}
          select={select}
          fullWidth={fullWidth}
          error={Boolean(fieldState.error)}
          helperText={fieldState.error?.message || helperText}
          margin="normal"
        >
          {select
            ? options.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))
            : null}
        </TextField>
      )}
    />
  );
}
