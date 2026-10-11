import type {ToolMenuProps} from 'sanity'

export function OnlyStructureToolMenu(props: ToolMenuProps) {
  const onlyStructure = props.tools.filter((tool) => tool.name === 'structure')
  return props.renderDefault({...props, tools: onlyStructure})
}
