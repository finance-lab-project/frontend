import type {Meta, StoryObj} from '@storybook/react-vite';
import {NavigationExample} from '../src/design/NavigationExample';

const meta = {
  title: 'Shell/Navigation',
  component: NavigationExample,
  parameters: {layout:'fullscreen'},
  args: {initialLanguage:'ru'}
} satisfies Meta<typeof NavigationExample>;
export default meta;
type Story = StoryObj<typeof meta>;

const desktop = {viewport:{value:'1440-900'}};
const phone = {viewport:{value:'390-844'}};
export const RussianDesktop: Story = {globals:desktop};
export const RussianPhone: Story = {globals:phone};
export const EnglishDesktop: Story = {globals:desktop, args:{initialLanguage:'en'}};
export const EnglishPhone: Story = {globals:phone, args:{initialLanguage:'en'}};

export const KeyboardFocus: Story = {
  args: {carryover:'missing'},
  play: async ({canvas}) => {
    canvas.getByRole('link', {name:/^(Инвестиции|Investments)$/}).focus();
  }
};
