/* Shows one picture on the whole screen until it is ended. It bridges the moment between the start screen and IchuOs.
   splash <picture>: 1600 by 900, 4 bytes for each point (blue, green, red, nothing). It covers the screen like the start screen does. */
#define _GNU_SOURCE
#include <fcntl.h>
#include <stdint.h>
#include <stdio.h>
#include <string.h>
#include <sys/mman.h>
#include <unistd.h>
#include <wayland-client.h>
#include "xdg-shell.h"

enum { PW = 1600, PH = 900 };
static struct wl_compositor *comp;
static struct wl_shm *shm;
static struct xdg_wm_base *base;
static struct wl_surface *surface;
static const uint32_t *pic;
static int w, h, drawn_w, drawn_h;

static void draw(void) {
  if (w <= 0 || h <= 0 || (w == drawn_w && h == drawn_h)) return;
  int size = w * h * 4, fd = memfd_create("splash", MFD_CLOEXEC);
  if (fd < 0 || ftruncate(fd, size) < 0) return;
  uint32_t *to = mmap(NULL, size, PROT_READ | PROT_WRITE, MAP_SHARED, fd, 0);
  if (to == MAP_FAILED) return;
  double k = (double)w / PW > (double)h / PH ? (double)w / PW : (double)h / PH, ox = (w - PW * k) / 2, oy = (h - PH * k) / 2;
  for (int y = 0; y < h; y++) {
    double fy = (y + .5 - oy) / k - .5; int y0 = fy < 0 ? 0 : (int)fy, y1 = y0 + 1 < PH ? y0 + 1 : PH - 1, b = (int)((fy - y0) * 256);
    if (b < 0) b = 0;
    for (int x = 0; x < w; x++) {
      double fx = (x + .5 - ox) / k - .5; int x0 = fx < 0 ? 0 : (int)fx, x1 = x0 + 1 < PW ? x0 + 1 : PW - 1, a = (int)((fx - x0) * 256);
      if (a < 0) a = 0;
      uint32_t p = pic[y0 * PW + x0], q = pic[y0 * PW + x1], r = pic[y1 * PW + x0], s = pic[y1 * PW + x1], out = 0xff000000;
      for (int c = 0; c < 24; c += 8) {
        int u = (p >> c & 255) * (256 - a) + (q >> c & 255) * a, v = (r >> c & 255) * (256 - a) + (s >> c & 255) * a;
        out |= (uint32_t)((u * (256 - b) + v * b) >> 16) << c;
      }
      to[y * w + x] = out;
    }
  }
  munmap(to, size);
  struct wl_shm_pool *pool = wl_shm_create_pool(shm, fd, size);
  struct wl_buffer *buf = wl_shm_pool_create_buffer(pool, 0, w, h, w * 4, WL_SHM_FORMAT_XRGB8888);
  wl_shm_pool_destroy(pool);
  close(fd);
  wl_surface_attach(surface, buf, 0, 0);
  wl_surface_damage_buffer(surface, 0, 0, w, h);
  wl_surface_commit(surface);
  drawn_w = w; drawn_h = h;
}

static void ping(void *d, struct xdg_wm_base *b, uint32_t n) { (void)d; xdg_wm_base_pong(b, n); }
static const struct xdg_wm_base_listener on_base = { ping };
static void ready(void *d, struct xdg_surface *s, uint32_t n) { (void)d; xdg_surface_ack_configure(s, n); draw(); }
static const struct xdg_surface_listener on_surface = { ready };
static void sized(void *d, struct xdg_toplevel *t, int32_t a, int32_t b, struct wl_array *s) { (void)d; (void)t; (void)s; if (a > 0 && b > 0) { w = a; h = b; } }
static void closed(void *d, struct xdg_toplevel *t) { (void)d; (void)t; _exit(0); }
static void bounds(void *d, struct xdg_toplevel *t, int32_t a, int32_t b) { (void)d; (void)t; (void)a; (void)b; }
static void caps(void *d, struct xdg_toplevel *t, struct wl_array *a) { (void)d; (void)t; (void)a; }
static const struct xdg_toplevel_listener on_top = { sized, closed, bounds, caps };

static void found(void *d, struct wl_registry *r, uint32_t id, const char *what, uint32_t v) {
  (void)d; (void)v;
  if (!strcmp(what, "wl_compositor")) comp = wl_registry_bind(r, id, &wl_compositor_interface, 4);
  else if (!strcmp(what, "wl_shm")) shm = wl_registry_bind(r, id, &wl_shm_interface, 1);
  else if (!strcmp(what, "xdg_wm_base")) { base = wl_registry_bind(r, id, &xdg_wm_base_interface, 1); xdg_wm_base_add_listener(base, &on_base, NULL); }
}
static void gone(void *d, struct wl_registry *r, uint32_t id) { (void)d; (void)r; (void)id; }
static const struct wl_registry_listener on_list = { found, gone };

int main(int n, char **a) {
  int fd = n > 1 ? open(a[1], O_RDONLY) : -1;
  if (fd < 0 || lseek(fd, 0, SEEK_END) != PW * PH * 4) { fprintf(stderr, "splash: no picture\n"); return 1; }
  pic = mmap(NULL, PW * PH * 4, PROT_READ, MAP_PRIVATE, fd, 0);
  struct wl_display *dpy = wl_display_connect(NULL);
  if (pic == MAP_FAILED || !dpy) return 1;
  wl_registry_add_listener(wl_display_get_registry(dpy), &on_list, NULL);
  wl_display_roundtrip(dpy);
  if (!comp || !shm || !base) return 1;
  surface = wl_compositor_create_surface(comp);
  struct xdg_surface *xs = xdg_wm_base_get_xdg_surface(base, surface);
  xdg_surface_add_listener(xs, &on_surface, NULL);
  struct xdg_toplevel *top = xdg_surface_get_toplevel(xs);
  xdg_toplevel_add_listener(top, &on_top, NULL);
  xdg_toplevel_set_title(top, "IchuOs");
  xdg_toplevel_set_fullscreen(top, NULL);
  wl_surface_commit(surface);
  while (wl_display_dispatch(dpy) != -1) {}
  return 0;
}
