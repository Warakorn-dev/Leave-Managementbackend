import { AuthService } from './auth.service';

describe('AuthService.verifyCaptcha', () => {
  it('accepts a valid captcha and marks it used only after validation succeeds', async () => {
    const prisma = {
      captcha: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'captcha-1',
          captchaCode: 'ABCD1',
          isUsed: false,
          expiredAt: new Date(Date.now() + 60000),
        }),
        update: jest.fn().mockResolvedValue({}),
      },
    };

    const service = new AuthService(
      prisma as any,
      {} as any,
      {} as any,
      {} as any,
    );

    await expect(
      service.verifyCaptcha({ captchaId: 'captcha-1', captchaCode: 'ABCD1' }),
    ).resolves.toEqual({ success: true });

    expect(prisma.captcha.update).toHaveBeenCalledWith({
      where: { id: 'captcha-1' },
      data: { isUsed: true },
    });
  });

  it('does not mark a captcha as used when the entered code is wrong', async () => {
    const prisma = {
      captcha: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'captcha-2',
          captchaCode: 'ABCD1',
          isUsed: false,
          expiredAt: new Date(Date.now() + 60000),
        }),
        update: jest.fn().mockResolvedValue({}),
      },
    };

    const service = new AuthService(
      prisma as any,
      {} as any,
      {} as any,
      {} as any,
    );

    await expect(
      service.verifyCaptcha({ captchaId: 'captcha-2', captchaCode: 'WRONG' }),
    ).rejects.toThrow('รหัส CAPTCHA ไม่ถูกต้อง');

    expect(prisma.captcha.update).not.toHaveBeenCalled();
  });
});
