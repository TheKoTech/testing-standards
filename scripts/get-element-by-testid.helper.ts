/** These helpers might exist in a repo. Reuse if possible. */
import { DebugElement } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

export function getElementsByTestId(
  fixture: ComponentFixture<unknown>,
  testId: string
): HTMLElement[] {
  return getDebugElementsByTestId(fixture, testId).map((e) => e.nativeElement);
}

export function getDebugElementsByTestId(
  fixture: ComponentFixture<unknown>,
  testId: string
): DebugElement[] {
  return fixture.debugElement.queryAll(By.css(`[data-testid="${testId}"]`));
}

export function getElementByTestId<T extends HTMLElement>(
  fixture: ComponentFixture<unknown>,
  testId: string
): T | undefined {
  return getDebugElementByTestId(fixture, testId)?.nativeElement as
    | T
    | undefined;
}

export function getDebugElementByTestId(
  fixture: ComponentFixture<unknown>,
  testId: string
): DebugElement | undefined {
  return fixture.debugElement.query(By.css(`[data-testid="${testId}"]`));
}
