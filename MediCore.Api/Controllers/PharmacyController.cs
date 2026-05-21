using MediCore.Api.DTOs;
using MediCore.Api.Services;
using MediCore.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MediCore.Api.Controllers;

[ApiController]
[Route("api/pharmacy")]
[Authorize]
public class PharmacyController : ControllerBase
{
    private readonly IPharmacyService _pharmacyService;

    public PharmacyController(IPharmacyService pharmacyService)
    {
        _pharmacyService = pharmacyService;
    }

    [HttpPost("medicines")]
    [Authorize(Roles = $"{nameof(RoleOption.Doctor)},{nameof(RoleOption.Pharmacist)},{nameof(RoleOption.Admin)}")]
    public async Task<IActionResult> AddMedicine([FromBody] AddMedicineRequestDto dto)
    {
        var result = await _pharmacyService.AddMedicineAsync(dto);
        return CreatedAtAction(nameof(GetMedicineById), new { id = result.MedicineID }, result);
    }

    [HttpGet("medicines")]
    [Authorize(Roles = $"{nameof(RoleOption.Admin)},{nameof(RoleOption.Doctor)},{nameof(RoleOption.Pharmacist)}")]
    public async Task<IActionResult> GetAllMedicines()
    {
        return Ok(await _pharmacyService.GetAllMedicinesAsync());
    }

    [HttpGet("medicines/{id}")]
    [Authorize(Roles = $"{nameof(RoleOption.Admin)},{nameof(RoleOption.Doctor)},{nameof(RoleOption.Pharmacist)}")]
    public async Task<IActionResult> GetMedicineById(string id)
    {
        return Ok(await _pharmacyService.GetMedicineByIdAsync(id));
    }

    [HttpPut("medicines/{id}/stock")]
    [Authorize(Roles = nameof(RoleOption.Pharmacist))]
    public async Task<IActionResult> UpdateStock(string id, [FromBody] UpdateStockRequestDto dto)
    {
        return Ok(await _pharmacyService.UpdateStockAsync(id, dto));
    }

    [HttpPut("medicines/{id}/status")]
    [Authorize(Roles = nameof(RoleOption.Admin))]
    public async Task<IActionResult> UpdateMedicineStatus(string id, [FromBody] UpdateMedicineStatusRequestDto dto)
    {
        return Ok(await _pharmacyService.UpdateMedicineStatusAsync(id, dto));
    }

    [HttpPut("medicines/{id}/reactivate")]
    [Authorize(Roles = $"{nameof(RoleOption.Pharmacist)},{nameof(RoleOption.Admin)}")]
    public async Task<IActionResult> ReactivateMedicine(string id)
    {
        return Ok(await _pharmacyService.ReactivateMedicineAsync(id));
    }

    [HttpDelete("medicines/{id}")]
    [Authorize(Roles = nameof(RoleOption.Pharmacist))]
    public async Task<IActionResult> RemoveMedicine(string id)
    {
        return Ok(await _pharmacyService.RemoveMedicineAsync(id));
    }

    [HttpDelete("medicines/{id}/permanent")]
    [Authorize(Roles = nameof(RoleOption.Pharmacist))]
    public async Task<IActionResult> HardDeleteMedicine(string id)
    {
        await _pharmacyService.HardDeleteMedicineAsync(id);
        return NoContent();
    }

    [HttpPost("dispense")]
    [Authorize(Roles = nameof(RoleOption.Pharmacist))]
    public async Task<IActionResult> Dispense([FromBody] DispenseMedicineRequestDto dto)
    {
        var result = await _pharmacyService.DispenseMedicineAsync(dto);
        return CreatedAtAction(nameof(GetDispenseById), new { id = result.DispenseID }, result);
    }

    [HttpGet("dispense")]
    [Authorize(Roles = $"{nameof(RoleOption.Admin)},{nameof(RoleOption.Pharmacist)}")]
    public async Task<IActionResult> GetAllDispenses()
    {
        return Ok(await _pharmacyService.GetAllDispensesAsync());
    }

    [HttpGet("dispense/{id}")]
    [Authorize(Roles = $"{nameof(RoleOption.Admin)},{nameof(RoleOption.Pharmacist)},{nameof(RoleOption.Doctor)}")]
    public async Task<IActionResult> GetDispenseById(string id)
    {
        return Ok(await _pharmacyService.GetDispenseByIdAsync(id));
    }

    [HttpGet("dispense/prescription/{prescriptionId}")]
    [Authorize(Roles = $"{nameof(RoleOption.Admin)},{nameof(RoleOption.Pharmacist)},{nameof(RoleOption.Doctor)}")]
    public async Task<IActionResult> GetDispenseByPrescription(string prescriptionId)
    {
        return Ok(await _pharmacyService.GetDispenseByPrescriptionAsync(prescriptionId));
    }

    [HttpGet("prescriptions/issued")]
    [Authorize(Roles = $"{nameof(RoleOption.Admin)},{nameof(RoleOption.Pharmacist)}")]
    public async Task<IActionResult> GetIssuedPrescriptions()
    {
        return Ok(await _pharmacyService.GetIssuedPrescriptionsAsync());
    }
}
