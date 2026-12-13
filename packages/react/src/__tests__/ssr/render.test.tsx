// @vitest-environment node
// SSR 兼容性总表：覆盖 vitest.config.ts 的全局 jsdom，让本文件运行在纯 node 环境
// （没有 document / window / Node），从而真正验证组件渲染阶段不依赖 DOM。
import type { ReactElement } from 'react';
import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import {
  Button,
  Input,
  Card,
  Badge,
  Select,
  Checkbox,
  Radio,
  Alert,
  Progress,
  Modal,
  Tabs,
  Switch,
  Slider,
  Tooltip,
  Popover,
  Avatar,
  Divider,
  Table,
  Pagination,
  Spinner,
  Skeleton,
  Breadcrumb,
  Toast
} from '../../index';

const noop = () => {};

interface SsrCase {
  /** 组件名，用于中文用例描述 */
  name: string;
  /** 仅给真实 Props 定义中的最小必填项 */
  element: ReactElement;
  /** 按组件真实实现取的关键标签 / role / 属性 */
  expected: string[];
}

// Props 说明（均取自各组件 *.tsx 的 interface）：
// - Select.options / Tabs.items / Tooltip.content+children / Popover.trigger+content /
//   Table.columns+data / Breadcrumb.items / Pagination.page+total+onChange /
//   Modal.open+onClose+children 是必填，其余组件无必填 props。
// - Table 的 columns 给单列最小定义、data 给单行满足 T extends Record<string, unknown>；
//   Tabs 的 items 给单项（key/label/content 三必填），Breadcrumb 的 items 给单项（label 必填）。
const cases: SsrCase[] = [
  {
    name: 'Button',
    element: <Button>保存</Button>,
    expected: ['<button', 'type="button"', '保存']
  },
  {
    name: 'Input',
    element: <Input />,
    expected: ['<input', '<div']
  },
  {
    name: 'Card',
    element: <Card>卡片内容</Card>,
    expected: ['<div', '卡片内容']
  },
  {
    name: 'Badge',
    element: <Badge>徽标</Badge>,
    expected: ['<span', '徽标']
  },
  {
    // options 为唯一必填项，给最小合法的单选项。
    name: 'Select',
    element: <Select options={[{ value: 'a', label: '甲' }]} />,
    expected: ['<select', '<option', '甲']
  },
  {
    name: 'Checkbox',
    element: <Checkbox />,
    expected: ['<input', 'type="checkbox"']
  },
  {
    name: 'Radio',
    element: <Radio />,
    expected: ['<input', 'type="radio"']
  },
  {
    name: 'Alert',
    element: <Alert>提示内容</Alert>,
    expected: ['role="alert"', '提示内容']
  },
  {
    name: 'Progress',
    element: <Progress />,
    expected: ['role="progressbar"', 'aria-valuenow="0"']
  },
  {
    // open / onClose / children 均必填；此处取打开态，关闭态由 modal.test.tsx 覆盖。
    name: 'Modal',
    element: <Modal open onClose={noop}>弹窗内容</Modal>,
    expected: ['role="dialog"', 'aria-modal="true"', '弹窗内容']
  },
  {
    // items 为必填项，单项需 key/label/content 三个字段。
    name: 'Tabs',
    element: <Tabs items={[{ key: 'one', label: '标签', content: '面板' }]} />,
    expected: ['role="tablist"', 'role="tab"', 'role="tabpanel"']
  },
  {
    name: 'Switch',
    element: <Switch />,
    expected: ['<input', 'type="checkbox"', 'role="switch"']
  },
  {
    name: 'Slider',
    element: <Slider />,
    expected: ['<input', 'type="range"']
  },
  {
    // content 与 children 均为必填项。
    name: 'Tooltip',
    element: <Tooltip content="提示">触发</Tooltip>,
    expected: ['<span', 'role="tooltip"', '提示']
  },
  {
    // trigger 与 content 均为必填项；默认非受控且 defaultOpen=false，故只渲染触发器。
    name: 'Popover',
    element: <Popover trigger="打开" content="浮层内容" />,
    expected: ['role="button"', 'aria-haspopup="dialog"', '打开']
  },
  {
    name: 'Avatar',
    element: <Avatar />,
    expected: ['<span', 'role="img"', 'aria-label="用户头像"']
  },
  {
    name: 'Divider',
    element: <Divider />,
    expected: ['<div', 'role="separator"', 'aria-orientation="horizontal"']
  },
  {
    // columns 与 data 均为必填项：单列最小定义 + 单行数据（泛型约束 Record<string, unknown>）。
    name: 'Table',
    element: <Table columns={[{ key: 'name', title: '姓名' }]} data={[{ name: '张三' }]} />,
    expected: ['<table', '<thead', 'scope="col"', '<tbody', '张三']
  },
  {
    // page / total / onChange 均为必填项。
    name: 'Pagination',
    element: <Pagination page={1} total={20} onChange={noop} />,
    expected: ['<nav', 'role="navigation"', '<ul', 'aria-label="上一页"']
  },
  {
    name: 'Spinner',
    element: <Spinner />,
    expected: ['<span', 'role="status"', 'aria-label="加载中"']
  },
  {
    name: 'Skeleton',
    element: <Skeleton />,
    expected: ['<div', 'aria-hidden="true"']
  },
  {
    // items 为必填项，单项只需 label。
    name: 'Breadcrumb',
    element: <Breadcrumb items={[{ label: '首页' }]} />,
    expected: ['<nav', 'aria-label="面包屑"', '<ol', 'aria-current="page"']
  },
  {
    name: 'Toast',
    element: <Toast>通知内容</Toast>,
    expected: ['role="status"', 'aria-live="polite"', '通知内容']
  }
];

describe('SSR 环境前提', () => {
  it('node 环境下确实没有 document 与 window', () => {
    expect(typeof document).toBe('undefined');
    expect(typeof window).toBe('undefined');
  });

  it('用例覆盖 index.ts 导出的全部 23 个组件', () => {
    expect(cases).toHaveLength(23);
    expect(new Set(cases.map((item) => item.name)).size).toBe(23);
  });
});

describe('23 个组件的服务端渲染', () => {
  it.each(cases)('[$name] 无 DOM 环境下 renderToString 不抛异常且输出含关键标签', ({ element, expected }) => {
    let html = '';

    expect(() => {
      html = renderToString(element);
    }).not.toThrow();
    expect(typeof html).toBe('string');
    expect(html).not.toBe('');
    expect(html.length).toBeGreaterThan(0);

    for (const fragment of expected) {
      expect(html).toContain(fragment);
    }
  });
});
