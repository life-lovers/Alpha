// Avatar 组件测试：验证 name 首字母回退、status 追加到 aria-label、src 图片渲染与可访问名称。
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Avatar } from '../../components/Avatar/Avatar';

describe('Avatar', () => {
  it('无 src 时用 name 首字母作为回退', () => {
    render(<Avatar name="John Doe" />);

    expect(screen.getByText('JD')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'John Doe的头像' })).toBeInTheDocument();
  });

  it('中文名取前两字作为回退', () => {
    render(<Avatar name="张三" />);

    expect(screen.getByText('张三')).toBeInTheDocument();
  });

  it('children 优先于 name 首字母作为回退内容', () => {
    render(
      <Avatar name="张三">
        李
      </Avatar>
    );

    expect(screen.getByText('李')).toBeInTheDocument();
    expect(screen.queryByText('张三')).not.toBeInTheDocument();
  });

  it('status 追加到 aria-label 的可访问名称', () => {
    render(<Avatar name="张三" status="online" />);

    expect(screen.getByRole('img', { name: '张三的头像，在线' })).toBeInTheDocument();
  });

  it('有 src 时渲染 img，alt 留空由外层 span 提供可访问名称', () => {
    const { container } = render(<Avatar src="/a.png" name="李四" />);

    const img = container.querySelector('img');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', '/a.png');
    expect(img).toHaveAttribute('alt', '');
    expect(screen.getByRole('img', { name: '李四的头像' })).toBeInTheDocument();
  });
});
