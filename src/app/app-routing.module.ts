import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  // Simple routing - no circular redirects
  { path: '', pathMatch: 'full', data: { title: 'CV Generator' } },
  { path: '**', redirectTo: '' } // Wildcard route for 404s
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { } 