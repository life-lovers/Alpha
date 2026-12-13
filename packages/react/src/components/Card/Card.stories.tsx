import type { Meta, StoryObj } from '@storybook/react';
import { Card } from './Card';

const meta: Meta<typeof Card> = {
  title: 'Componentes/Card',
  component: Card,
  tags: ['autodocs'],
  args: {
    variant: 'outlined',
    padding: 'md',
    interactive: false
  },
  argTypes: {
    variant: { control: 'select', options: ['outlined', 'elevated', 'filled'] },
    padding: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    interactive: { control: 'boolean' },
    onClick: { action: 'clicked' }
  },
  parameters: {
    docs: {
      description: {
        component:
          'Container de conteúdo com 3 variants (outlined / elevated / filled) e slots de `header`/`footer`. ' +
          'Com `interactive`, vira um alvo clicável acessível por teclado (Enter/Espaço). Alterne o tema no toolbar.'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Outlined: Story = {
  args: { header: 'Título do card', children: 'Conteúdo principal do card com texto de exemplo.' }
};
export const Elevated: Story = {
  args: { variant: 'elevated', header: 'Card elevado', children: 'Sombra sutil sobre o fundo.' }
};
export const Filled: Story = {
  args: { variant: 'filled', header: 'Card preenchido', children: 'Fundo preenchido com container neutro.' }
};
export const WithFooter: Story = {
  args: {
    header: 'Resumo da conta',
    children: 'Saldo disponível: R$ 1.240,00',
    footer: 'Atualizado há 2 minutos'
  }
};
export const Interactive: Story = {
  args: {
    interactive: true,
    variant: 'elevated',
    header: 'Clique em mim',
    children: 'Passe o mouse e pressione Enter — state de foco acessível.'
  },
  parameters: { layout: 'padded' }
};

const variants = ['outlined', 'elevated', 'filled'] as const;

export const TodasAsVariantes: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: { story: 'As **3 variants** lado a lado, todas com header/footer. Alterne o tema no toolbar.' }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16 }}>
      {variants.map((variant) => (
        <Card key={variant} variant={variant} header={variant} footer="Rodapé">
          Conteúdo do card {variant}.
        </Card>
      ))}
    </div>
  )
};
