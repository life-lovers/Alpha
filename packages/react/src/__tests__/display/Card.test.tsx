// Card 组件测试：验证 header/body/footer 渲染、interactive 时的 role/tabIndex、点击与键盘触发 onClick。
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Card } from '../../components/Card/Card';

describe('Card', () => {
  it('渲染 header、children 与 footer', () => {
    render(
      <Card header={<div>卡片标题</div>} footer={<div>卡片底部</div>}>
        卡片内容
      </Card>
    );

    expect(screen.getByText('卡片标题')).toBeInTheDocument();
    expect(screen.getByText('卡片内容')).toBeInTheDocument();
    expect(screen.getByText('卡片底部')).toBeInTheDocument();
  });

  it('interactive 时暴露 button role 且可聚焦（tabindex=0）', () => {
    render(<Card interactive>可点击卡片</Card>);

    const card = screen.getByRole('button', { name: '可点击卡片' });
    expect(card).toHaveAttribute('tabindex', '0');
  });

  it('非 interactive 时不暴露 button role', () => {
    render(<Card>普通卡片</Card>);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('普通卡片')).toBeInTheDocument();
  });

  it('点击 interactive 卡片触发 onClick', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Card interactive onClick={onClick}>
        提交卡片
      </Card>
    );

    await user.click(screen.getByRole('button', { name: '提交卡片' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('interactive 卡片按 Enter 触发 onClick', () => {
    const onClick = vi.fn();
    render(
      <Card interactive onClick={onClick}>
        键盘卡片
      </Card>
    );

    fireEvent.keyDown(screen.getByRole('button', { name: '键盘卡片' }), { key: 'Enter' });

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
