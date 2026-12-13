import type { Meta, StoryObj } from '@storybook/react';
import { Input } from './Input';

const SearchIcon = (
  <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%" aria-hidden="true">
    <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
    <path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const meta: Meta<typeof Input> = {
  title: 'Componentes/Input',
  component: Input,
  tags: ['autodocs'],
  args: {
    label: 'E-mail',
    placeholder: 'nome@exemplo.com',
    variant: 'default',
    size: 'md',
    disabled: false,
    fullWidth: false
  },
  argTypes: {
    variant: { control: 'select', options: ['default', 'filled'] },
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    error: { control: 'boolean' },
    onChange: { action: 'changed' }
  },
  parameters: {
    docs: {
      description: {
        component:
          'Campo de texto com `label`, `helperText`, estado de erro e ícones. ' +
          'Apenas tokens semânticos — use o toolbar pra alternar light/dark. ' +
          'Acessibilidade: `label` associado via `htmlFor`, `aria-invalid` e `aria-describedby` automáticos.'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {};
export const Filled: Story = { args: { variant: 'filled' } };
export const WithHelperText: Story = {
  args: { helperText: 'Usaremos seu e-mail apenas para contato.' }
};
export const WithError: Story = {
  args: { error: true, helperText: 'Informe um e-mail válido.', defaultValue: 'email-invalido' }
};
export const Disabled: Story = { args: { disabled: true, defaultValue: 'nao@editavel.com' } };
export const WithIcon: Story = {
  args: { label: 'Buscar', placeholder: 'Pesquisar...', iconLeft: SearchIcon }
};
export const FullWidth: Story = {
  args: { fullWidth: true, placeholder: 'Largura total' },
  parameters: { layout: 'padded' }
};

const sizes = ['sm', 'md', 'lg'] as const;

export const TodasAsVariantes: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story: 'Matriz de **2 variants × 3 tamanhos**, mais os estados error/disabled. Alterne o tema no toolbar.'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 28, width: 320 }}>
      {(['default', 'filled'] as const).map((variant) => (
        <div key={variant} style={{ display: 'grid', gap: 12 }}>
          <strong style={{ fontSize: 14, textTransform: 'capitalize' }}>{variant}</strong>
          {sizes.map((size) => (
            <Input key={size} variant={variant} size={size} label={`Tamanho ${size}`} placeholder={`Input ${size}`} />
          ))}
          <Input variant={variant} label="Com erro" error helperText="Campo obrigatório" />
          <Input variant={variant} label="Desabilitado" disabled defaultValue="Não editável" />
          <Input variant={variant} label="Buscar" iconLeft={SearchIcon} placeholder="Pesquisar..." />
        </div>
      ))}
    </div>
  )
};
