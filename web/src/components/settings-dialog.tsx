import { SettingsIcon } from 'lucide-react'
import type { FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import type { BrokerConfig } from '@/types/broker'

function saveAccount({ currentTarget }: FormEvent<HTMLFormElement>) {
  for (const id of ['compte', 'motDePasse']) {
    const input = currentTarget.querySelector<HTMLInputElement>(`#${id}`)
    sessionStorage.setItem(id, input?.value ?? '')
  }
}

export function SettingsDialog({ config }: { config: BrokerConfig }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" className="h-10 gap-2 px-4" />}>
        <SettingsIcon aria-hidden="true" />
        Réglages
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="duration-200">
        <form autoComplete="off" className="grid gap-6" onSubmit={saveAccount}>
          <DialogTitle className="text-2xl">Réglages</DialogTitle>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="broker">Broker</FieldLabel>
              <Input id="broker" name="broker" required spellCheck={false} defaultValue={config.host} />
            </Field>
            <Field>
              <FieldLabel htmlFor="port">Port</FieldLabel>
              <Input id="port" name="port" type="number" min="1" max="65535" required defaultValue={config.port} />
            </Field>
            <Field>
              <FieldLabel htmlFor="prefixe">Préfixe des topics</FieldLabel>
              <Input id="prefixe" name="prefixe" required spellCheck={false} defaultValue={config.prefix} />
            </Field>
            <Field>
              <FieldLabel htmlFor="compte">Compte</FieldLabel>
              <Input id="compte" placeholder="page-alexis-cyril" spellCheck={false} defaultValue={config.username} />
            </Field>
            <Field>
              <FieldLabel htmlFor="motDePasse">Mot de passe</FieldLabel>
              <Input id="motDePasse" type="password" defaultValue={config.password} />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" className="h-10 px-4" />}>Annuler</DialogClose>
            <Button type="submit" className="h-10 px-4">
              Se connecter
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
