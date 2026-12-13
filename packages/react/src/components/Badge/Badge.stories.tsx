import type { Meta, StoryObj } from '@storybook/react';
import { Badge } from './Badge';

const meta: Meta<typeof Badge> = {
  title: 'Componentes/Badge',
  component: Badge,
  tags: ['autodocs'],
  args: {
    variant: 'neutral',
    dot: false,
    children: 'Status'
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['neutral', 'primary', 'success', 'warning', 'critical', 'info']
    },
    dot: { control: 'boolean' }
  },
  parameters: {
    docs: {
      description: {
        component:
          'Etiqueta curta de status em 6 variantes semânticas. Cores vêm de tokens ' +
          '`container-status-*-tint` + `text-*`, então acompanham o tema light/dark automaticamente.'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Badge>;

export const Neutral: Story = { args: { children: 'Rascunho' } };
export const Primary: Story = { args: { variant: 'primary', children: 'Ativo' } };
export const Success: Story = { args: { variant: 'success', children: 'Concluído' } };
export const Warning: Story = { args: { variant: 'warning', children: 'Pendente' } };
export const Critical: Story = { args: { variant: 'critical', children: 'Falhou' } };
export const Info: Story = { args: { variant: 'info', children: 'Em revisão' } };
export const WithDot: Story = { args: { variant: 'success', dot: true, children: 'Online' } };

const variants = ['neutral', 'primary', 'success', 'warning', 'critical', 'info'] as const;

export const TodasAsVariantes: Story = {
  parameters: {
    layout: 'padded',
    docs: { description: { story: 'As **6 variantes** semânticas. Alterne o tema no toolbar.' } }
  },
  render: () => (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      {variants.map((variant) => (
        <Badge key={variant} variant={variant} dot>
          {variant}
        </Badge>
      ))}
    </div>
  )
};
