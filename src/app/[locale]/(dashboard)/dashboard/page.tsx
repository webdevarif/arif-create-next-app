import React from 'react';
import { auth, signOut } from '@/lib/auth';
import { Button } from '@/components/ui/button';

const Dashboard = async () => {
  const session = await auth();
  return (
    <div>
      <h2 className="text-lg font-semibold md:text-2xl mb-6">Dashboard</h2>
      <div>
        <div>{JSON.stringify(session)}</div>

        
      <form
          action={async () => {
            // signOut() Method will be declared later
            'use server';
            await signOut();
          }}
        >
          <Button>
            Log Out
          </Button>
        </form>

        <p>Lorem, ipsum dolor sit amet consectetur adipisicing elit. Laborum inventore sunt unde dolores possimus ipsa! Unde autem eaque eos pariatur repellendus aut earum, quas numquam! Distinctio, at vero quisquam commodi cum excepturi facilis id aut illo, inventore magnam. Quod ut molestiae voluptates velit iusto culpa hic iste rem, aspernatur ullam nobis ex ratione libero blanditiis omnis vero sed deserunt, rerum itaque, molestias obcaecati est quam. Dolor earum possimus sunt sapiente repudiandae laborum fugit fuga error vero nisi! Tenetur magni non tempore eius delectus atque harum laudantium pariatur tempora voluptatem. Earum, eum? Delectus dignissimos repellat ipsa explicabo a temporibus itaque eligendi, assumenda in perspiciatis quas est aliquid qui ipsum maiores nulla deleniti eum? Praesentium illum dignissimos ex rerum, blanditiis explicabo suscipit.</p>
      </div>
    </div>
  )
}

export default Dashboard;