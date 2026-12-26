import { useState } from "react";
import {
  Accordion,
  Button,
  CommandPalette,
  Dialog,
  Drawer,
  Field,
  Input,
  Tooltip,
  useToast
} from "../../lib";
import { ComponentDoc } from "../ComponentDoc";

export function OverlaysShowcases() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [drawerSide, setDrawerSide] = useState<"right" | "left">("right");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const { toast } = useToast();

  return (
    <>
      <ComponentDoc
        id="dialog"
        name="Dialog (Confirmation & Form)"
        description="Portal modal dialog with focus trapping, backdrop dismissal, and focus restoration."
        a11yNotes="Locks body scroll, traps Tab/Shift+Tab inside focusable children, closes on Escape, and restores focus to the trigger element on close."
        code={`<Dialog open={open} onOpenChange={setOpen} title="Ship Release">
  <p>Confirm production build?</p>
</Dialog>`}
        propsTable={[
          { name: "open / onOpenChange", type: "boolean / fn", description: "Controls visibility." },
          { name: "title", type: "string", description: "Required accessible heading." },
          { name: "footer", type: "ReactNode", description: "Optional action footer." }
        ]}
      >
        <div className="docs-preview-row">
          <Button onClick={() => setConfirmOpen(true)}>Confirmation Dialog</Button>
          <Button variant="secondary" onClick={() => setFormOpen(true)}>
            Form Dialog
          </Button>

          <Dialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title="Publish v2.0.0"
            description="Press Tab to cycle focus or Escape to close and restore focus."
            footer={
              <>
                <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    setConfirmOpen(false);
                    toast({ title: "Published", description: "Release queued.", tone: "success" });
                  }}
                >
                  Confirm
                </Button>
              </>
            }
          >
            <p style={{ margin: 0, color: "var(--ui-ink-muted)" }}>
              Rendered via <code>createPortal</code> into <code>document.body</code> with full keyboard focus management.
            </p>
          </Dialog>

          <Dialog
            open={formOpen}
            onOpenChange={setFormOpen}
            title="Invite Team Member"
            description="Focus moves automatically to the first input."
            footer={
              <>
                <Button variant="ghost" onClick={() => setFormOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    setFormOpen(false);
                    toast({ title: "Invite sent", tone: "success" });
                  }}
                >
                  Send Invite
                </Button>
              </>
            }
          >
            <Field label="Colleague email">
              {(props) => <Input {...props} placeholder="name@autonomous.eu" />}
            </Field>
          </Dialog>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="drawer"
        name="Drawer (Left & Right)"
        description="Slide-over panel for inspectors, filters, or mobile navigation with focus trap and Escape dismissal."
        a11yNotes="Implements role='dialog' + aria-modal='true', traps focus, locks scroll, and restores focus to trigger."
        code={`<Drawer open={open} onOpenChange={setOpen} side="right" title="Inspector">
  <p>Panel contents</p>
</Drawer>`}
        propsTable={[
          { name: "side", type: '"right" | "left"', defaultValue: '"right"', description: "Slide-over edge." },
          { name: "open / onOpenChange", type: "boolean / fn", description: "Controlled visibility." }
        ]}
      >
        <div className="docs-preview-row">
          <Button
            variant="secondary"
            onClick={() => {
              setDrawerSide("left");
              setDrawerOpen(true);
            }}
          >
            Open Left Drawer
          </Button>
          <Button
            onClick={() => {
              setDrawerSide("right");
              setDrawerOpen(true);
            }}
          >
            Open Right Drawer
          </Button>
          <Drawer
            open={drawerOpen}
            onOpenChange={setDrawerOpen}
            side={drawerSide}
            title="Component Inspector"
            description={`Anchored to the ${drawerSide} edge.`}
            footer={
              <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
                Done
              </Button>
            }
          >
            <p style={{ margin: 0, color: "var(--ui-ink-muted)" }}>
              Drawers share the exact same focus-trap and Escape-restoration guarantees as Dialog.
            </p>
          </Drawer>
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="commandpalette"
        name="CommandPalette"
        description="Keyboard-first modal command launcher with live filtering, shortcut badges, and global Cmd/Ctrl+K binding."
        a11yNotes="Implements role='dialog' + aria-modal='true', combobox + listbox wiring, ArrowUp/ArrowDown/Enter/Escape navigation, and restores focus on close."
        code={`<CommandPalette open={open} onOpenChange={setOpen} enableShortcut items={items} />`}
        propsTable={[
          { name: "open / onOpenChange", type: "boolean / fn", description: "Controlled visibility state." },
          { name: "items", type: "CommandItem[]", description: "Searchable command actions." },
          { name: "enableShortcut", type: "boolean", defaultValue: "false", description: "Global Cmd/Ctrl+K toggle." }
        ]}
      >
        <div className="docs-preview-row">
          <Button onClick={() => setCmdOpen(true)}>Open Command Palette</Button>
          <span style={{ fontFamily: "var(--ui-font-mono)", fontSize: 12, color: "var(--ui-ink-muted)" }}>
            Or press Ctrl+K / ⌘K
          </span>
          <CommandPalette
            open={cmdOpen}
            onOpenChange={setCmdOpen}
            enableShortcut
            items={[
              {
                id: "top",
                label: "Jump to Overview",
                group: "NAV",
                shortcut: "O",
                onSelect: () => document.getElementById("overview")?.scrollIntoView()
              },
              {
                id: "spiral",
                label: "Jump to HeroSpiral",
                group: "NAV",
                shortcut: "H",
                onSelect: () => document.getElementById("herospiral")?.scrollIntoView()
              },
              {
                id: "toast",
                label: "Trigger Success Toast",
                group: "ACTION",
                shortcut: "T",
                onSelect: () =>
                  toast({ title: "Command executed", description: "Triggered via CommandPalette.", tone: "success" })
              }
            ]}
          />
        </div>
      </ComponentDoc>

      <ComponentDoc
        id="accordion"
        name="Accordion"
        description="Expandable disclosure list supporting single or multiple open panels."
        a11yNotes="Connects each trigger button to its panel via aria-expanded, aria-controls, role='region', and aria-labelledby."
        code={`<Accordion type="single" items={items} />`}
        propsTable={[
          { name: "items", type: "AccordionItem[]", description: "Array of { id, title, content }." },
          { name: "type", type: '"single" | "multiple"', defaultValue: '"single"', description: "Allow one or many open panels." }
        ]}
      >
        <Accordion
          defaultOpenIds={["a1"]}
          items={[
            {
              id: "a1",
              title: "How are these components tested?",
              content: "Every primitive is verified with Vitest, React Testing Library, and user-event for real keyboard and ARIA interactions."
            },
            {
              id: "a2",
              title: "Do all components share dark/light theme parity?",
              content: "Yes. Both tokens.css and gosseye.dev read the same CSS custom properties and localStorage theme key."
            }
          ]}
        />
      </ComponentDoc>

      <ComponentDoc
        id="tooltip"
        name="Tooltip"
        description="Lightweight hover and keyboard-focus hint bubble with 4 placement options."
        a11yNotes="Opens on both hover and keyboard focus, closes on blur or Escape, and associates the tooltip via role='tooltip' + aria-describedby."
        code={`<Tooltip content="Press Ctrl+K to search" placement="top">
  <Button variant="secondary">Hover or Focus</Button>
</Tooltip>`}
        propsTable={[
          { name: "content", type: "ReactNode", description: "Tooltip text or element." },
          { name: "placement", type: '"top" | "bottom" | "left" | "right"', defaultValue: '"top"', description: "Relative position." }
        ]}
      >
        <div className="docs-preview-row">
          <Tooltip content="Top placement" placement="top">
            <Button variant="secondary">Top</Button>
          </Tooltip>
          <Tooltip content="Bottom placement" placement="bottom">
            <Button variant="secondary">Bottom</Button>
          </Tooltip>
          <Tooltip content="Right placement" placement="right">
            <Button variant="secondary">Right</Button>
          </Tooltip>
        </div>
      </ComponentDoc>
    </>
  );
}
