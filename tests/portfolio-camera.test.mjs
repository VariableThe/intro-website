import test from "node:test";
import assert from "node:assert/strict";
import { readPosition, getShot } from "../src/components/portfolio/camera-path.ts";

test("maps real section offsets to reversible, bounded progress",()=>{
  const offsets=[0,700,1500,2300,3200,3900];
  assert.equal(readPosition(-10,offsets),0);
  assert.equal(readPosition(350,offsets),0.5);
  assert.equal(readPosition(700,offsets),1);
  assert.equal(readPosition(1900,offsets),2.5);
  assert.equal(readPosition(5000,offsets),5);
  assert.equal(readPosition(10,[]),0);
});

test("camera pushes toward the logo, moves sideways, and reaches every station",()=>{
  let prev=getShot(0,false);
  for(let i=1;i<=100;i++){
    const t=i/20;
    const next=getShot(t,false);
    assert(next.every(Number.isFinite));
    assert(next[2]<=prev[2]);
    assert(next[2]>next[5]);
    prev=next;
  }
  assert(getShot(.52,false)[0]>getShot(0,false)[0]);
  assert(getShot(.52,false)[2]<getShot(0,false)[2]);
  assert(getShot(2,false)[0]<getShot(1,false)[0]);
});

test("compact shots move laterally less without losing chapter depth",()=>{
  for(let i=1;i<=5;i++){
    const wide=getShot(i,false), narrow=getShot(i,true);
    assert(Math.abs(narrow[0])<Math.abs(wide[0]));
    assert.equal(narrow[5],wide[5]);
  }
});
