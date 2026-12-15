import { Plus } from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button, IconButton } from "../../src/components/ui/button";
import { Input, Label, Textarea } from "../../src/components/ui/field";
import { Badge, Card, Separator, Skeleton } from "../../src/components/ui/surfaces";

function Fixture() {
  return (
    <Card className="m-4 max-w-xl space-y-4">
      <Badge variant="accent">Preview</Badge>
      <div>
        <Label htmlFor="name">Name</Label>
        <Input id="name" placeholder="Enter a name" />
      </div>
      <div>
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" aria-invalid="true" aria-describedby="notes-error" />
        <p id="notes-error" className="text-danger">Notes are too short.</p>
      </div>
      <Input aria-label="Disabled field" disabled />
      <div className="flex flex-wrap gap-2">
        <Button>Save</Button>
        <Button variant="secondary">Cancel</Button>
        <Button variant="ghost" disabled>Unavailable</Button>
        <Button loading>Saving</Button>
        <IconButton label="Add"><Plus /></IconButton>
      </div>
      <Separator />
      <Skeleton id="placeholder" className="h-4 w-24" />
    </Card>
  );
}

// Compile with React's JSX runtime, not Playwright's component-test JSX transform.
export function renderFixture() {
  return renderToStaticMarkup(<Fixture />);
}
