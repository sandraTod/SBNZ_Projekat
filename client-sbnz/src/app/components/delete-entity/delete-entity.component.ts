import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-delete-entity',
  templateUrl: './delete-entity.component.html',
  styleUrls: ['./delete-entity.component.css']
})
export class DeleteEntityComponent implements OnInit {
  isDelete: boolean = false;

  constructor(public ref: MatDialogRef<DeleteEntityComponent>, @Inject(MAT_DIALOG_DATA) public data: { title: string; name: string }) { }

  ngOnInit(): void {
  }

  closePopup(){
    this.ref.close();
  }

  deleteEntity(){

    this.isDelete = true;
    this.ref.close(this.isDelete);
    
  }

}
