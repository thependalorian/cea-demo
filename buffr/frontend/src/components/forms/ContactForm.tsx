import React from 'react';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useForm } from 'react-hook-form';

interface ContactValues { name: string; email: string; message: string }

const ContactForm: React.FC = () => {
  const form = useForm<ContactValues>({ defaultValues: { name: '', email: '', message: '' } });

  const onSubmit = (values: ContactValues) => {
    console.log('Contact submit', values);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField name="name" control={form.control} render={({ field }) => (
          <FormItem>
            <FormLabel>Name</FormLabel>
            <FormControl><Input {...field} placeholder="Your name" /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <FormField name="email" control={form.control} render={({ field }) => (
          <FormItem>
            <FormLabel>Email</FormLabel>
            <FormControl><Input type="email" {...field} placeholder="you@example.com" /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <FormField name="message" control={form.control} render={({ field }) => (
          <FormItem>
            <FormLabel>Message</FormLabel>
            <FormControl><Textarea {...field} placeholder="How can we help?" /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <Button type="submit">Send</Button>
      </form>
    </Form>
  );
};

export default ContactForm;
