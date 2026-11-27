import { Badge } from "@workspace/ui/components/voxshield/badge"
import { Button } from "@workspace/ui/components/voxshield/button"
import {
  Tabs,
  TabsList,
  TabsPanel,
  TabsPanels,
  TabsTab,
} from "@workspace/ui/components/voxshield/tabs"

export default function Page() {
  return (
    <div className="flex min-h-svh p-6">
      <div className="flex max-w-md min-w-0 flex-col gap-4 text-sm leading-loose">
        <div className="flex items-center gap-2">
          <h1 className="font-medium">VoxShield</h1>
          <Badge>Components ready</Badge>
        </div>
        <Tabs defaultValue="overview">
          <TabsList aria-label="Sections">
            <TabsTab value="overview">Overview</TabsTab>
            <TabsTab value="settings">Settings</TabsTab>
          </TabsList>
          <TabsPanels>
            <TabsPanel value="overview">Built with VoxShield components on ui-sdk.</TabsPanel>
            <TabsPanel value="settings">Settings go here.</TabsPanel>
          </TabsPanels>
        </Tabs>
        <div className="flex gap-2">
          <Button variant="primary">Primary</Button>
          <Button>Default</Button>
        </div>
        <div className="text-muted-foreground font-mono text-xs">
          (Press <kbd>d</kbd> to toggle dark mode)
        </div>
      </div>
    </div>
  )
}
