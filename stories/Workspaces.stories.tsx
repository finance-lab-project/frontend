import type {Meta,StoryObj} from '@storybook/react-vite';
import {WorkspaceExample} from '../src/design/WorkspaceExample';
const meta = {title:'Settings/Budget workspace',component:WorkspaceExample,parameters:{layout:'padded'}} satisfies Meta<typeof WorkspaceExample>;
export default meta;
type Story=StoryObj<typeof meta>;
export const English:Story = {args:{initialLanguage:'en'}};
export const Russian:Story = {args:{initialLanguage:'ru'}};
